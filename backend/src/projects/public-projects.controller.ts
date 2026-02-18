import { Controller, Get, Param } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { UsersService } from '../users/users.service';
import { ProfilesService } from '../profiles/profiles.service';

/** Public API for viewing portfolios by username (subdomain or path). */
@Controller('public')
export class PublicProjectsController {
  constructor(
    private projectsService: ProjectsService,
    private usersService: UsersService,
    private profilesService: ProfilesService,
  ) {}

  @Get('portfolio/:username')
  async getPortfolioByUsername(@Param('username') username: string) {
    const user = await this.usersService.findByUsername(username);
    if (!user) return { error: 'Portfolio not found' };
    const profile = await this.profilesService.getOrCreate(user.id);
    if (!profile.isPublic) return { error: 'Portfolio is private' };
    const projects = await this.projectsService.findAllByUser(user.id);
    const published = projects.filter((p) => p.isPublished).map((p) => ({
      id: p.id,
      titleAr: p.titleAr,
      titleEn: p.titleEn,
      description: p.description,
      projectType: p.projectType,
      category: p.category,
      completionDate: p.completionDate,
      location: p.location,
      area: p.area,
      status: p.status,
      designConcept: p.designConcept,
      tags: p.tags,
      images: (p.images || []).map((img) => ({
        id: img.id,
        url: img.url,
        thumbnailUrl: img.thumbnailUrl,
        caption: img.caption,
        isCover: img.isCover,
        category: img.category,
      })),
    }));
    return {
      username: user.username,
      profile: {
        fullNameAr: profile.fullNameAr,
        fullNameEn: profile.fullNameEn,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        specialization: profile.specialization,
        university: profile.university,
        city: profile.city,
        country: profile.country,
        linkedinUrl: profile.linkedinUrl,
        instagramUrl: profile.instagramUrl,
        behanceUrl: profile.behanceUrl,
        pinterestUrl: profile.pinterestUrl,
        website: profile.website,
      },
      projects: published,
    };
  }
}
