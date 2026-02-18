import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return this.generateTokens(user);
  }

  async register(dto: RegisterDto) {
    const user = await this.usersService.create(dto);
    const { passwordHash, ...safe } = user;
    return this.generateTokens(safe);
  }

  private generateTokens(payload: { id: string; email: string }) {
    const accessToken = this.jwtService.sign({ sub: payload.id, email: payload.email });
    return { accessToken, user: payload };
  }
}
