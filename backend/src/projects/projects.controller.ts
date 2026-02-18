import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProjectsService } from './projects.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateProjectDto,
  ) {
    return this.projectsService.create(user.id, dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async findAll(@CurrentUser() user: { id: string }) {
    return this.projectsService.findAllByUser(user.id);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.projectsService.findOne(id, user.id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  async update(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projectsService.update(id, user.id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    await this.projectsService.remove(id, user.id);
  }

  @Post(':id/images')
  @UseGuards(AuthGuard('jwt'))
  async addImage(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() body: { url: string; thumbnailUrl?: string; category?: string; caption?: string; isCover?: boolean },
  ) {
    return this.projectsService.addImage(id, user.id, body);
  }

  @Put(':id/images/reorder')
  @UseGuards(AuthGuard('jwt'))
  async reorderImages(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() body: { imageIds: string[] },
  ) {
    await this.projectsService.reorderImages(id, user.id, body.imageIds);
  }

  @Delete(':id/images/:imageId')
  @UseGuards(AuthGuard('jwt'))
  async removeImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
    @CurrentUser() user: { id: string },
  ) {
    await this.projectsService.removeImage(id, user.id, imageId);
  }
}
