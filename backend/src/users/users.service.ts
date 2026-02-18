import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { RegisterDto } from '../auth/dto/register.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(dto: RegisterDto): Promise<User> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    let username: string | null = dto.username || null;
    if (username) {
      const taken = await this.userRepo.findOne({ where: { username } });
      if (taken) throw new ConflictException('Username already taken');
    } else {
      username = this.generateUsernameFromEmail(dto.email);
      const existingUsername = await this.userRepo.findOne({ where: { username } });
      if (existingUsername) username = `${username}-${Date.now().toString(36)}`;
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      email: dto.email,
      passwordHash,
      username,
    });
    return this.userRepo.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  /** Returns user without passwordHash for API responses */
  async findByIdSafe(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { username } });
  }

  private generateUsernameFromEmail(email: string): string {
    const base = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20);
    return base || 'user';
  }
}
