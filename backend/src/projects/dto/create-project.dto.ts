import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsBoolean,
  IsArray,
  MaxLength,
} from 'class-validator';
import { ProjectType, ProjectCategory, ProjectStatus } from '../entities/project.entity';

export class CreateProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  titleAr?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  titleEn?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['residential', 'commercial', 'cultural', 'educational', 'health', 'recreational', 'urban_planning', 'interior_design', 'landscape', 'restoration', 'other'])
  projectType?: ProjectType;

  @IsOptional()
  @IsEnum(['academic', 'training', 'personal', 'competition', 'real_work'])
  category?: ProjectCategory;

  @IsOptional()
  @IsDateString()
  completionDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  area?: string;

  @IsOptional()
  @IsEnum(['design', 'built', 'competition', 'concept'])
  status?: ProjectStatus;

  @IsOptional()
  @IsString()
  designConcept?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
