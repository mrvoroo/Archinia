import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(Profile)
    private profileRepo: Repository<Profile>,
  ) {}

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profileRepo.findOne({ where: { userId } });
  }

  async findById(id: string): Promise<Profile | null> {
    return this.profileRepo.findOne({ where: { id } });
  }

  async getOrCreate(userId: string): Promise<Profile> {
    let profile = await this.findByUserId(userId);
    if (!profile) {
      profile = this.profileRepo.create({ userId });
      profile = await this.profileRepo.save(profile);
    }
    return profile;
  }

  async update(userId: string, dto: UpdateProfileDto): Promise<Profile> {
    const profile = await this.getOrCreate(userId);
    Object.assign(profile, dto);
    return this.profileRepo.save(profile);
  }
}
