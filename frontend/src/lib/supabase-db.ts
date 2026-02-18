"use client";

/**
 * نسخة بدون Supabase — نفس الـ types المستخدمة في التطبيق،
 * دوال القراءة ترجع قيم فارغة ودوال الكتابة لا تعمل (لا يوجد backend).
 */

export type EducationItem = {
  institution?: string | null;
  degree?: string | null;
  year?: string | null;
  description?: string | null;
};
export type CourseItem = {
  name?: string | null;
  provider?: string | null;
  year?: string | null;
  url?: string | null;
};
export type ExperienceItem = {
  role?: string | null;
  company?: string | null;
  period?: string | null;
  description?: string | null;
};

export type ProfileDoc = {
  fullNameAr?: string | null;
  fullNameEn?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  specialization?: string | null;
  yearOrExperience?: string | null;
  university?: string | null;
  phone?: string | null;
  website?: string | null;
  linkedinUrl?: string | null;
  instagramUrl?: string | null;
  behanceUrl?: string | null;
  pinterestUrl?: string | null;
  city?: string | null;
  country?: string | null;
  education?: EducationItem[] | null;
  courses?: CourseItem[] | null;
  experience?: ExperienceItem[] | null;
  locale?: string;
  isPublic?: boolean;
  templateId?: string | null;
  username?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type ProjectVideo = {
  url: string;
  title?: string | null;
  description?: string | null;
  summary?: string | null;
};
export type ProjectVideoRow = ProjectVideo & { id: string; sortOrder?: number };
export type ProjectDoc = {
  userId: string;
  titleAr?: string | null;
  titleEn?: string | null;
  description?: string | null;
  projectType?: string | null;
  projectTypeOther?: string | null;
  projectStyle?: string | null;
  projectStyleOther?: string | null;
  category?: string | null;
  categoryOther?: string | null;
  completionDate?: string | null;
  location?: string | null;
  area?: string | null;
  status?: string | null;
  statusOther?: string | null;
  designConcept?: string | null;
  tags?: string[];
  videoUrls?: ProjectVideoRow[];
  sortOrder?: number;
  isPublished?: boolean;
  softwareUsed?: string[] | null;
  softwareOther?: string | null;
  materials?: string[] | null;
  materialsOther?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};
export type ProjectImageDoc = {
  url: string;
  thumbnailUrl?: string | null;
  category?: string | null;
  caption?: string | null;
  title?: string | null;
  description?: string | null;
  imageCategory?: string | null;
  sortOrder: number;
  isCover: boolean;
  createdAt?: string | null;
};

const NOT_CONFIGURED = "Backend not configured (no database in this build).";

export async function updateUserUsername(
  _userId: string,
  _username: string | null,
): Promise<void> {}

export async function getProfile(
  _userId: string,
): Promise<(ProfileDoc & { id: string }) | null> {
  return null;
}

export async function setProfile(
  _userId: string,
  _data: Partial<ProfileDoc>,
): Promise<void> {}

export async function getProjectsByUser(
  _userId: string,
): Promise<(ProjectDoc & { id: string })[]> {
  return [];
}

export async function getProject(
  _projectId: string,
  _userId?: string,
): Promise<(ProjectDoc & { id: string }) | null> {
  return null;
}

export async function createProject(
  _userId: string,
  _data: Partial<ProjectDoc>,
): Promise<ProjectDoc & { id: string }> {
  throw new Error(NOT_CONFIGURED);
}

export async function updateProject(
  _projectId: string,
  _userId: string,
  _data: Partial<ProjectDoc>,
): Promise<void> {}

export async function deleteProject(
  _projectId: string,
  _userId: string,
): Promise<void> {}

export async function getProjectImages(
  _projectId: string,
): Promise<(ProjectImageDoc & { id: string })[]> {
  return [];
}

export async function getProjectVideos(
  _projectId: string,
): Promise<ProjectVideoRow[]> {
  return [];
}

export async function addProjectImage(
  _projectId: string,
  _userId: string,
  _data: {
    url: string;
    thumbnailUrl?: string;
    category?: string;
    caption?: string;
    title?: string;
    description?: string;
    imageCategory?: string;
    isCover?: boolean;
  },
): Promise<ProjectImageDoc & { id: string }> {
  throw new Error(NOT_CONFIGURED);
}

export async function updateProjectImage(
  _projectId: string,
  _userId: string,
  _imageId: string,
  _data: Partial<{
    title: string | null;
    description: string | null;
    caption: string | null;
    imageCategory: string;
    isCover: boolean;
  }>,
): Promise<void> {}

export async function deleteProjectImage(
  _projectId: string,
  _userId: string,
  _imageId: string,
): Promise<void> {}

export async function addProjectVideo(
  _projectId: string,
  _userId: string,
  _data: {
    url: string;
    title?: string | null;
    description?: string | null;
    summary?: string | null;
  },
): Promise<ProjectVideoRow> {
  throw new Error(NOT_CONFIGURED);
}

export async function updateProjectVideo(
  _projectId: string,
  _userId: string,
  _videoId: string,
  _data: Partial<{
    url: string;
    title: string | null;
    description: string | null;
    summary: string | null;
  }>,
): Promise<void> {}

export async function deleteProjectVideo(
  _projectId: string,
  _userId: string,
  _videoId: string,
): Promise<void> {}

export async function getPublicPortfolioByUsername(
  _username: string,
): Promise<
  | {
      username: string;
      profile: ProfileDoc | null;
      projects: (ProjectDoc & {
        id: string;
        images?: (ProjectImageDoc & { id: string })[];
      })[];
    }
  | { error: string }
> {
  return { error: NOT_CONFIGURED };
}
