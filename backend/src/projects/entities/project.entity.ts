import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ProjectImage } from './project-image.entity';

export type ProjectType =
  | 'residential'
  | 'commercial'
  | 'cultural'
  | 'educational'
  | 'health'
  | 'recreational'
  | 'urban_planning'
  | 'interior_design'
  | 'landscape'
  | 'restoration'
  | 'other';

export type ProjectCategory = 'academic' | 'training' | 'personal' | 'competition' | 'real_work';

export type ProjectStatus = 'design' | 'built' | 'competition' | 'concept';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  titleAr: string | null;

  @Column({ nullable: true })
  titleEn: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', nullable: true })
  projectType: ProjectType | null;

  @Column({ type: 'varchar', nullable: true })
  category: ProjectCategory | null;

  @Column({ type: 'date', nullable: true })
  completionDate: string | null;

  @Column({ nullable: true })
  location: string | null;

  @Column({ nullable: true })
  area: string | null;

  @Column({ type: 'varchar', nullable: true })
  status: ProjectStatus | null;

  @Column({ type: 'text', nullable: true })
  designConcept: string | null;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[] | null;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ default: true })
  isPublished: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ProjectImage, (img) => img.project, { cascade: true })
  images: ProjectImage[];
}
