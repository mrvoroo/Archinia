'use client';

import type { ProfileDoc } from '@/lib/supabase-db';
import type { ProjectDoc, ProjectImageDoc } from '@/lib/supabase-db';
import type { TrainingTaskId } from './training-config';

type ProfileLike = Pick<
  ProfileDoc,
  | 'username'
  | 'avatarUrl'
  | 'bio'
  | 'linkedinUrl'
  | 'behanceUrl'
  | 'instagramUrl'
  | 'pinterestUrl'
  | 'templateId'
  | 'isPublic'
> & { username?: string | null };

type ProjectLike = Pick<ProjectDoc, 'projectType' | 'category'> & {
  images?: (Pick<ProjectImageDoc, 'isCover'> & { id: string })[];
};

/**
 * Auto-detect which tasks are completed from profile and projects.
 * Used on dashboard load to sync progress.
 */
export function computeCompletedTasksFromData(
  profile: ProfileLike | null,
  projects: ProjectLike[],
  previouslyCompleted: TrainingTaskId[]
): TrainingTaskId[] {
  const completed = new Set<TrainingTaskId>(previouslyCompleted);

  if (!profile) return Array.from(completed);

  // Phase 1
  if (profile.username != null && String(profile.username).trim() !== '') {
    completed.add('task_username');
  }
  if (profile.avatarUrl != null && String(profile.avatarUrl).trim() !== '') {
    completed.add('task_avatar');
  }
  if (profile.bio != null && profile.bio.length > 20) {
    completed.add('task_bio');
  }
  const hasSocial =
    (profile.linkedinUrl && profile.linkedinUrl.trim() !== '') ||
    (profile.behanceUrl && profile.behanceUrl.trim() !== '') ||
    (profile.instagramUrl && profile.instagramUrl.trim() !== '') ||
    (profile.pinterestUrl && profile.pinterestUrl.trim() !== '');
  if (hasSocial) {
    completed.add('task_social');
  }

  // Phase 2 — need at least one project
  const firstProject = projects[0];
  if (projects.length >= 1) {
    completed.add('task_project');
  }
  if (firstProject?.images && firstProject.images.length >= 3) {
    completed.add('task_images');
  }
  if (firstProject?.projectType && firstProject?.category) {
    completed.add('task_category');
  }
  if (firstProject?.images?.some((img) => img.isCover)) {
    completed.add('task_cover');
  }

  // Phase 3
  if (profile.templateId != null && String(profile.templateId).trim() !== '') {
    completed.add('task_template');
  }
  if (profile.isPublic === true) {
    completed.add('task_publish');
  }
  if (completed.has('task_publish')) {
    completed.add('task_share');
  }

  return Array.from(completed) as TrainingTaskId[];
}

export const TASK_ORDER: TrainingTaskId[] = [
  'task_username',
  'task_avatar',
  'task_bio',
  'task_social',
  'task_project',
  'task_images',
  'task_category',
  'task_cover',
  'task_template',
  'task_publish',
  'task_share',
];

/**
 * Get the first incomplete task id (next task to do).
 */
export function getNextTaskId(completedTasks: TrainingTaskId[]): TrainingTaskId | null {
  for (const id of TASK_ORDER) {
    if (!completedTasks.includes(id)) return id;
  }
  return null;
}
