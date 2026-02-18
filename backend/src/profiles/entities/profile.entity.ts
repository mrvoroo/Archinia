import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  userId: string;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  fullNameAr: string | null;

  @Column({ nullable: true })
  fullNameEn: string | null;

  @Column({ nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ nullable: true })
  specialization: string | null;

  @Column({ nullable: true })
  yearOrExperience: string | null;

  @Column({ nullable: true })
  university: string | null;

  @Column({ nullable: true })
  phone: string | null;

  @Column({ nullable: true })
  website: string | null;

  @Column({ nullable: true })
  linkedinUrl: string | null;

  @Column({ nullable: true })
  instagramUrl: string | null;

  @Column({ nullable: true })
  behanceUrl: string | null;

  @Column({ nullable: true })
  pinterestUrl: string | null;

  @Column({ nullable: true })
  city: string | null;

  @Column({ nullable: true })
  country: string | null;

  @Column({ default: 'en' })
  locale: string;

  @Column({ default: true })
  isPublic: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
