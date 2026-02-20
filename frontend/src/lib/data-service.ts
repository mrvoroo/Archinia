'use client';

import {
  getProfile,
  setProfile,
  updateUserUsername,
  getProjectsByUser,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
  addProjectImage,
  updateProjectImage,
  deleteProjectImage,
  addProjectVideo,
  updateProjectVideo,
  deleteProjectVideo,
  getPublicPortfolioByUsername,
  type ProfileDoc,
  type ProjectDoc,
  type ProjectImageDoc,
  type ProjectVideoRow,
} from './supabase-db';

export async function getProfileData(userId: string): Promise<(ProfileDoc & { id: string }) | null> {
  return getProfile(userId);
}

export async function updateProfileData(userId: string, data: Record<string, unknown>): Promise<void> {
  const profileData = data as Partial<ProfileDoc>;
  const usernameValue = (data.username as string)?.trim() || null;

  // Update users collection first (source of truth for login). If this fails (e.g. USERNAME_TAKEN), we don't update profile.
  if ('username' in data) {
    try {
      await updateUserUsername(userId, usernameValue);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg === 'USERNAME_TAKEN') throw new Error('USERNAME_TAKEN');
      if (msg.includes('permission') || msg.includes('Permission') || msg.includes('PERMISSION_DENIED')) {
        throw new Error('USERNAME_SYNC_DENIED');
      }
      throw e;
    }
  }

  await setProfile(userId, profileData);
}

export async function getProjectsList(userId: string): Promise<(ProjectDoc & { id: string })[]> {
  return getProjectsByUser(userId);
}

export async function getProjectData(projectId: string, userId?: string): Promise<(ProjectDoc & { id: string }) | null> {
  return getProject(projectId, userId);
}

export async function createProjectData(userId: string, data: Record<string, unknown>): Promise<ProjectDoc & { id: string }> {
  return createProject(userId, data as Partial<ProjectDoc>);
}

export async function updateProjectData(
  projectId: string,
  userId: string,
  data: Record<string, unknown>
): Promise<void> {
  return updateProject(projectId, userId, data as Partial<ProjectDoc>);
}

export async function deleteProjectData(projectId: string, userId: string): Promise<void> {
  return deleteProject(projectId, userId);
}

export async function reorderProjectsData(userId: string, projectIds: string[]): Promise<void> {
  return reorderProjects(userId, projectIds);
}

export async function addProjectImageData(
  projectId: string,
  userId: string,
  data: {
    url: string;
    thumbnailUrl?: string;
    caption?: string;
    title?: string;
    description?: string;
    imageCategory?: string;
    isCover?: boolean;
  }
): Promise<ProjectImageDoc & { id: string }> {
  return addProjectImage(projectId, userId, data);
}

export async function updateProjectImageData(
  projectId: string,
  userId: string,
  imageId: string,
  data: { title?: string | null; description?: string | null; caption?: string | null; imageCategory?: string; isCover?: boolean }
): Promise<void> {
  return updateProjectImage(projectId, userId, imageId, data);
}

export async function deleteProjectImageData(projectId: string, userId: string, imageId: string): Promise<void> {
  return deleteProjectImage(projectId, userId, imageId);
}

export async function addProjectVideoData(
  projectId: string,
  userId: string,
  data: { url: string; title?: string | null; description?: string | null; summary?: string | null }
): Promise<ProjectVideoRow> {
  return addProjectVideo(projectId, userId, data);
}

export async function updateProjectVideoData(
  projectId: string,
  userId: string,
  videoId: string,
  data: { url?: string; title?: string | null; description?: string | null; summary?: string | null }
): Promise<void> {
  return updateProjectVideo(projectId, userId, videoId, data);
}

export async function deleteProjectVideoData(projectId: string, userId: string, videoId: string): Promise<void> {
  return deleteProjectVideo(projectId, userId, videoId);
}

export type PublicPortfolioData = {
  username: string;
  profile: ProfileDoc | null;
  projects: (ProjectDoc & { id: string; images?: (ProjectImageDoc & { id: string })[] })[];
};
export type PublicPortfolioError = { error: string };

export async function getPublicPortfolioData(username: string): Promise<PublicPortfolioData | PublicPortfolioError> {
  return getPublicPortfolioByUsername(username);
}
