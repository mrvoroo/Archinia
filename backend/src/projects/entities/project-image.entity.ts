import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Project } from './project.entity';

export type ImageCategory =
  | 'site_analysis'
  | 'concept_diagram'
  | 'site_plan'
  | 'floor_plan'
  | 'elevation'
  | 'section'
  | 'detail'
  | 'exterior_perspective'
  | 'interior_perspective'
  | 'rendering'
  | 'physical_model'
  | 'construction'
  | 'other';

@Entity('project_images')
export class ProjectImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  projectId: string;

  @ManyToOne(() => Project, (project) => project.images, { onDelete: 'CASCADE' })
  @JoinColumn()
  project: Project;

  @Column()
  url: string;

  @Column({ nullable: true })
  thumbnailUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  category: ImageCategory | null;

  @Column({ nullable: true })
  caption: string | null;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ default: false })
  isCover: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
