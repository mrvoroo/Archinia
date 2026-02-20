"use client";

import { DEMO_PORTFOLIO_DATA } from './demo-portfolio-data';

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
  firstName?: string | null;
  lastName?: string | null;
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
export type ProjectPdfRow = { id: string; url: string; title?: string | null; sortOrder?: number };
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
  pdfUrls?: ProjectPdfRow[];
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

const USE_FIRESTORE =
  typeof process !== "undefined" && !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

// —— تخزين محلي (localStorage) للتشغيل بدون Backend/Firebase ——
const LOCAL_STORAGE_KEY = "archinia_local_store";

type StoredProject = ProjectDoc & {
  id: string;
  images?: (ProjectImageDoc & { id: string })[];
  videoUrls?: ProjectVideoRow[];
  pdfUrls?: ProjectPdfRow[];
};

type LocalStore = {
  projects: StoredProject[];
  profiles: Record<string, ProfileDoc & { id: string }>;
  demoPortfolio?: import('./data-service').PublicPortfolioData;
};

function getLocalStore(): LocalStore {
  if (typeof window === "undefined") return { projects: [], profiles: {} };
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { projects: [], profiles: {} };
    const parsed = JSON.parse(raw) as LocalStore;
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      profiles: parsed.profiles && typeof parsed.profiles === "object" ? parsed.profiles : {},
    };
  } catch {
    return { projects: [], profiles: {} };
  }
}

function setLocalStore(store: LocalStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

function nextId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 11);
}

export async function updateUserUsername(
  userId: string,
  username: string | null,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).updateUserUsername(userId, username);
  const trimmed = username?.trim() || null;
  if (trimmed) {
    const normalized = trimmed.toLowerCase();
    const store = getLocalStore();
    for (const [uid, p] of Object.entries(store.profiles)) {
      if (uid !== userId && (p.username ?? "").toLowerCase() === normalized) {
        throw new Error("USERNAME_TAKEN");
      }
    }
  }
  const store = getLocalStore();
  const profile = store.profiles[userId];
  if (profile) {
    store.profiles[userId] = { ...profile, username: trimmed ?? undefined };
    setLocalStore(store);
  }
}

export async function getProfile(
  userId: string,
): Promise<(ProfileDoc & { id: string }) | null> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getProfile(userId);
  const store = getLocalStore();
  const p = store.profiles[userId];
  return p ? { ...p, id: userId } : null;
}

export async function setProfile(
  userId: string,
  data: Partial<ProfileDoc>,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).setProfile(userId, data);
  const store = getLocalStore();
  const existing = store.profiles[userId] || { id: userId };
  store.profiles[userId] = { ...existing, ...data, id: userId };
  setLocalStore(store);
}

export async function getProjectsByUser(
  userId: string,
): Promise<(ProjectDoc & { id: string })[]> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getProjectsByUser(userId);
  const store = getLocalStore();
  return store.projects
    .filter((p) => p.userId === userId)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map(({ images: _img, videoUrls: _vu, pdfUrls: _pv, ...rest }) => rest);
}

// ——— Admin: Users & Portfolios ———
export type UserInfo = {
  id: string;
  email: string | null;
  username: string | null;
  createdAt?: string | null;
};

export type PortfolioInfo = {
  userId: string;
  email: string | null;
  username: string | null;
  profileName: string | null;
  projectsCount: number;
  portfolioUrl: string;
};

export async function getUsersList(): Promise<UserInfo[]> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getUsersList();
  const store = getLocalStore();
  return Object.entries(store.profiles).map(([id, profile]) => ({
    id,
    email: null,
    username: profile.username ?? null,
    createdAt: profile.createdAt ?? null,
  }));
}

export async function getCompletedPortfolios(): Promise<PortfolioInfo[]> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getCompletedPortfolios();
  const store = getLocalStore();
  const portfolios: PortfolioInfo[] = [];
  
  for (const [userId, profile] of Object.entries(store.profiles)) {
    const username = profile.username;
    if (!username) continue;
    
    const userProjects = store.projects.filter(
      (p) => p.userId === userId && p.isPublished
    );
    
    if (userProjects.length > 0) {
      portfolios.push({
        userId,
        email: null,
        username,
        profileName: profile.fullNameEn || profile.fullNameAr || null,
        projectsCount: userProjects.length,
        portfolioUrl: `/p/${username}`,
      });
    }
  }
  
  return portfolios.sort((a, b) => (a.username || '').localeCompare(b.username || ''));
}

export async function getProject(
  projectId: string,
  userId?: string,
): Promise<(ProjectDoc & { id: string }) | null> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getProject(projectId, userId);
  const store = getLocalStore();
  const p = store.projects.find((x) => x.id === projectId);
  if (!p) return null;
  if (userId != null && p.userId !== userId) return null;
  return p as ProjectDoc & { id: string };
}

export async function createProject(
  userId: string,
  data: Partial<ProjectDoc>,
): Promise<ProjectDoc & { id: string }> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).createProject(userId, data);
  const store = getLocalStore();
  const id = nextId();
  const count = store.projects.filter((p) => p.userId === userId).length;
  const project: StoredProject = {
    userId,
    id,
    sortOrder: count,
    images: [],
    videoUrls: [],
    pdfUrls: [],
    ...data,
  } as StoredProject;
  store.projects.push(project);
  setLocalStore(store);
  const { images: _img, videoUrls: _vu, pdfUrls: _pv, ...rest } = project;
  return rest as ProjectDoc & { id: string };
}

export async function updateProject(
  projectId: string,
  userId: string,
  data: Partial<ProjectDoc>,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).updateProject(projectId, userId, data);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) return;
  const existing = store.projects[idx];
  const { images, videoUrls, pdfUrls } = existing;
  const nextPdfUrls = data.pdfUrls !== undefined ? data.pdfUrls : (pdfUrls ?? []);
  store.projects[idx] = { ...existing, ...data, id: projectId, userId, images, videoUrls, pdfUrls: nextPdfUrls };
  setLocalStore(store);
}

export async function deleteProject(
  projectId: string,
  userId: string,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).deleteProject(projectId, userId);
  const store = getLocalStore();
  store.projects = store.projects.filter((p) => !(p.id === projectId && p.userId === userId));
  setLocalStore(store);
}

/** ترتيب المشاريع: projectIds بالترتيب المطلوب (الأول يظهر أولاً في البورتفوليو) */
export async function reorderProjects(
  userId: string,
  projectIds: string[],
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).reorderProjects(userId, projectIds);
  const store = getLocalStore();
  projectIds.forEach((id, index) => {
    const idx = store.projects.findIndex((p) => p.id === id && p.userId === userId);
    if (idx !== -1) store.projects[idx].sortOrder = index;
  });
  setLocalStore(store);
}

export async function getProjectImages(
  projectId: string,
): Promise<(ProjectImageDoc & { id: string })[]> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getProjectImages(projectId);
  const store = getLocalStore();
  const p = store.projects.find((x) => x.id === projectId);
  const list = p?.images ?? [];
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProjectVideos(
  projectId: string,
): Promise<ProjectVideoRow[]> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getProjectVideos(projectId);
  const store = getLocalStore();
  const p = store.projects.find((x) => x.id === projectId);
  const list = p?.videoUrls ?? [];
  return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export async function addProjectImage(
  projectId: string,
  userId: string,
  data: {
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
  if (USE_FIRESTORE) return (await import("./firestore-db")).addProjectImage(projectId, userId, data);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) throw new Error(NOT_CONFIGURED);
  const project = store.projects[idx];
  const images = project.images ?? [];
  const sortOrder = images.length;
  const newImage: ProjectImageDoc & { id: string } = {
    id: nextId(),
    url: data.url,
    thumbnailUrl: data.thumbnailUrl ?? null,
    category: data.category ?? null,
    caption: data.caption ?? null,
    title: data.title ?? null,
    description: data.description ?? null,
    imageCategory: data.imageCategory ?? null,
    sortOrder,
    isCover: data.isCover ?? false,
  };
  if (data.isCover) {
    for (let i = 0; i < images.length; i++) {
      images[i] = { ...images[i], isCover: false };
    }
  }
  project.images = [...images, newImage];
  setLocalStore(store);
  return newImage;
}

export async function updateProjectImage(
  projectId: string,
  userId: string,
  imageId: string,
  data: Partial<{
    title: string | null;
    description: string | null;
    caption: string | null;
    imageCategory: string;
    isCover: boolean;
  }>,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).updateProjectImage(projectId, userId, imageId, data);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) return;
  const project = store.projects[idx];
  const images = project.images ?? [];
  const imgIdx = images.findIndex((i) => i.id === imageId);
  if (imgIdx === -1) return;
  if (data.isCover) {
    for (let i = 0; i < images.length; i++) {
      images[i] = { ...images[i], isCover: i === imgIdx };
    }
  } else {
    images[imgIdx] = { ...images[imgIdx], ...data };
  }
  project.images = [...images];
  setLocalStore(store);
}

export async function deleteProjectImage(
  projectId: string,
  userId: string,
  imageId: string,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).deleteProjectImage(projectId, userId, imageId);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) return;
  const project = store.projects[idx];
  project.images = (project.images ?? []).filter((i) => i.id !== imageId);
  setLocalStore(store);
}

export async function addProjectVideo(
  projectId: string,
  userId: string,
  data: {
    url: string;
    title?: string | null;
    description?: string | null;
    summary?: string | null;
  },
): Promise<ProjectVideoRow> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).addProjectVideo(projectId, userId, data);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) throw new Error(NOT_CONFIGURED);
  const project = store.projects[idx];
  const videoUrls = project.videoUrls ?? [];
  const newVideo: ProjectVideoRow = {
    id: nextId(),
    url: data.url,
    title: data.title ?? null,
    description: data.description ?? null,
    summary: data.summary ?? null,
    sortOrder: videoUrls.length,
  };
  project.videoUrls = [...videoUrls, newVideo];
  setLocalStore(store);
  return newVideo;
}

export async function updateProjectVideo(
  projectId: string,
  userId: string,
  videoId: string,
  data: Partial<{
    url: string;
    title: string | null;
    description: string | null;
    summary: string | null;
  }>,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).updateProjectVideo(projectId, userId, videoId, data);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) return;
  const project = store.projects[idx];
  const videoUrls = project.videoUrls ?? [];
  const vIdx = videoUrls.findIndex((v) => v.id === videoId);
  if (vIdx === -1) return;
  videoUrls[vIdx] = { ...videoUrls[vIdx], ...data };
  project.videoUrls = [...videoUrls];
  setLocalStore(store);
}

export async function deleteProjectVideo(
  projectId: string,
  userId: string,
  videoId: string,
): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).deleteProjectVideo(projectId, userId, videoId);
  const store = getLocalStore();
  const idx = store.projects.findIndex((p) => p.id === projectId && p.userId === userId);
  if (idx === -1) return;
  const project = store.projects[idx];
  project.videoUrls = (project.videoUrls ?? []).filter((v) => v.id !== videoId);
  setLocalStore(store);
}

export async function getPublicPortfolioByUsername(
  username: string,
): Promise<
  | {
      username: string;
      profile: (ProfileDoc & { id: string }) | null;
      projects: (ProjectDoc & {
        id: string;
        images?: (ProjectImageDoc & { id: string })[];
        pdfUrls?: ProjectPdfRow[];
      })[];
    }
  | { error: string }
> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getPublicPortfolioByUsername(username);
  const store = getLocalStore();
  let userId: string | null = null;
  let profile: (ProfileDoc & { id: string }) | null = null;
  const profileEntry = Object.entries(store.profiles).find(
    ([_, p]) => (p.username ?? "").toLowerCase() === username.toLowerCase()
  );
  if (profileEntry) {
    userId = profileEntry[0];
    profile = { ...profileEntry[1], id: profileEntry[0] };
  } else if (username.toLowerCase() === "admin") {
    userId = "local-admin";
    profile = store.profiles["local-admin"] ? { ...store.profiles["local-admin"], id: "local-admin" } : null;
  }
  if (!userId) {
    return { error: "Portfolio not found" };
  }
  const projects = store.projects
    .filter((p) => p.userId === userId && p.isPublished)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((p) => ({
      ...p,
      id: p.id,
      images: p.images,
      videoUrls: p.videoUrls ?? [],
      pdfUrls: p.pdfUrls ?? [],
    }));
  return { username, profile: profile ? { ...profile, id: profile.id } : null, projects };
}

// ——— Demo Portfolio (Admin only) ———
export async function getDemoPortfolio(): Promise<import('./data-service').PublicPortfolioData | null> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).getDemoPortfolio();
  // Local: return saved demo or default
  const store = getLocalStore();
  return store.demoPortfolio || (DEMO_PORTFOLIO_DATA as unknown as import('./data-service').PublicPortfolioData);
}

export async function saveDemoPortfolio(data: import('./data-service').PublicPortfolioData, userId: string): Promise<void> {
  if (USE_FIRESTORE) return (await import("./firestore-db")).saveDemoPortfolio(data, userId);
  // Local: save to localStorage for demo
  const store = getLocalStore();
  store.demoPortfolio = data;
  setLocalStore(store);
}
