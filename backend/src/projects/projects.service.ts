import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { ProjectImage, ImageCategory } from './entities/project-image.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectRepo: Repository<Project>,
    @InjectRepository(ProjectImage)
    private imageRepo: Repository<ProjectImage>,
  ) {}

  async create(userId: string, dto: CreateProjectDto): Promise<Project> {
    const project = this.projectRepo.create({ ...dto, userId });
    return this.projectRepo.save(project);
  }

  async findAllByUser(userId: string): Promise<Project[]> {
    return this.projectRepo.find({
      where: { userId },
      relations: ['images'],
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId?: string): Promise<Project> {
    const where: { id: string; userId?: string } = { id };
    if (userId) where.userId = userId;
    const project = await this.projectRepo.findOne({
      where,
      relations: ['images'],
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(id: string, userId: string, dto: UpdateProjectDto): Promise<Project> {
    const project = await this.findOne(id, userId);
    Object.assign(project, dto);
    return this.projectRepo.save(project);
  }

  async remove(id: string, userId: string): Promise<void> {
    const project = await this.findOne(id, userId);
    await this.projectRepo.remove(project);
  }

  async addImage(
    projectId: string,
    userId: string,
    data: { url: string; thumbnailUrl?: string; category?: ImageCategory | string; caption?: string; isCover?: boolean },
  ): Promise<ProjectImage> {
    await this.findOne(projectId, userId);
    const maxOrder = await this.imageRepo
      .createQueryBuilder('i')
      .where('i.projectId = :projectId', { projectId })
      .select('MAX(i.sortOrder)', 'max')
      .getRawOne();
    const nextOrder = Number(maxOrder?.max ?? -1) + 1;
    const category: ImageCategory | null = data.category != null && typeof data.category === 'string'
      ? (data.category as ImageCategory)
      : null;
    const image = this.imageRepo.create({
      projectId,
      url: data.url,
      thumbnailUrl: data.thumbnailUrl ?? null,
      category,
      caption: data.caption ?? null,
      isCover: data.isCover ?? false,
      sortOrder: nextOrder,
    });
    return this.imageRepo.save(image) as Promise<ProjectImage>;
  }

  async reorderImages(projectId: string, userId: string, imageIds: string[]): Promise<void> {
    await this.findOne(projectId, userId);
    for (let i = 0; i < imageIds.length; i++) {
      await this.imageRepo.update({ id: imageIds[i], projectId }, { sortOrder: i });
    }
  }

  async removeImage(projectId: string, userId: string, imageId: string): Promise<void> {
    await this.findOne(projectId, userId);
    const img = await this.imageRepo.findOne({ where: { id: imageId, projectId } });
    if (img) await this.imageRepo.remove(img);
  }
}
