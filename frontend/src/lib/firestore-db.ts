'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
  onSnapshot,
  arrayUnion,
} from 'firebase/firestore';
import { getFirestoreDb } from '@/lib/firebase';
import type {
  ProfileDoc,
  ProjectDoc,
  ProjectImageDoc,
  ProjectPdfRow,
  ProjectVideoRow,
} from './supabase-db';
import type { PublicPortfolioData } from './data-service';

function db() {
  const d = getFirestoreDb();
  if (!d) throw new Error('Firestore is not configured');
  return d;
}

function nextId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 11);
}

/** Firestore does not accept undefined; remove such keys. */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

// ——— Profile ———
export async function getProfile(userId: string): Promise<(ProfileDoc & { id: string }) | null> {
  const snap = await getDoc(doc(db(), 'profiles', userId));
  if (!snap.exists()) return null;
  const data = snap.data();
  const createdAt = data.createdAt?.toDate?.();
  const updatedAt = data.updatedAt?.toDate?.();
  return {
    id: snap.id,
    ...data,
    createdAt: createdAt ? createdAt.toISOString() : null,
    updatedAt: updatedAt ? updatedAt.toISOString() : null,
  } as ProfileDoc & { id: string };
}

export async function setProfile(userId: string, data: Partial<ProfileDoc>): Promise<void> {
  const ref = doc(db(), 'profiles', userId);
  const snap = await getDoc(ref);
  const payload = stripUndefined({ ...data, updatedAt: serverTimestamp() });
  if (!snap.exists()) {
    (payload as Record<string, unknown>).createdAt = serverTimestamp();
    await setDoc(ref, payload);
  } else {
    await updateDoc(ref, payload);
  }
}

// ——— Users (username only) ———
/** Check if a different user already has this username (case-insensitive). */
async function isUsernameTakenByOther(normalized: string, currentUserId: string): Promise<boolean> {
  const q = query(
    collection(db(), 'users'),
    where('usernameLower', '==', normalized)
  );
  const snap = await getDocs(q);
  for (const d of snap.docs) {
    if (d.id !== currentUserId) return true;
  }
  return false;
}

export async function updateUserUsername(userId: string, username: string | null): Promise<void> {
  const trimmed = username?.trim() || null;
  const normalized = trimmed ? trimmed.toLowerCase() : '';

  if (normalized) {
    const taken = await isUsernameTakenByOther(normalized, userId);
    if (taken) throw new Error('USERNAME_TAKEN');
  }

  const ref = doc(db(), 'users', userId);
  await setDoc(
    ref,
    {
      username: trimmed ?? null,
      usernameLower: normalized || null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// ——— Projects ———
function projectToStore(data: Record<string, unknown>, id: string): ProjectDoc & { id: string } {
  const createdAt = (data.createdAt as { toDate?: () => Date })?.toDate?.();
  const updatedAt = (data.updatedAt as { toDate?: () => Date })?.toDate?.();
  const { createdAt: _, updatedAt: __, ...rest } = data;
  return {
    ...rest,
    id,
    createdAt: createdAt ? createdAt.toISOString() : null,
    updatedAt: updatedAt ? updatedAt.toISOString() : null,
  } as ProjectDoc & { id: string };
}

export async function getProjectsByUser(userId: string): Promise<(ProjectDoc & { id: string })[]> {
  const q = query(
    collection(db(), 'projects'),
    where('userId', '==', userId)
  );
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => projectToStore(d.data(), d.id));
  list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  return list;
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
  const snap = await getDocs(collection(db(), 'users'));
  return snap.docs.map((d) => {
    const data = d.data();
    const createdAt = data.createdAt?.toDate?.();
    return {
      id: d.id,
      email: data.email ?? null,
      username: data.username ?? null,
      createdAt: createdAt ? createdAt.toISOString() : null,
    };
  });
}

export async function getCompletedPortfolios(): Promise<PortfolioInfo[]> {
  const usersSnap = await getDocs(collection(db(), 'users'));
  const portfolios: PortfolioInfo[] = [];
  
  for (const userDoc of usersSnap.docs) {
    const userData = userDoc.data();
    const userId = userDoc.id;
    const username = userData.username ?? null;
    
    if (!username) continue;
    
    const profileSnap = await getDoc(doc(db(), 'profiles', userId));
    if (!profileSnap.exists()) continue;
    
    const projectsSnap = await getDocs(
      query(
        collection(db(), 'projects'),
        where('userId', '==', userId),
        where('isPublished', '==', true)
      )
    );
    
    if (projectsSnap.size > 0) {
      const profileData = profileSnap.data();
      portfolios.push({
        userId,
        email: userData.email ?? null,
        username,
        profileName: profileData.fullNameEn || profileData.fullNameAr || null,
        projectsCount: projectsSnap.size,
        portfolioUrl: `/p/${username}`,
      });
    }
  }
  
  return portfolios.sort((a, b) => (a.username || '').localeCompare(b.username || ''));
}

export async function getProject(projectId: string, userId?: string): Promise<(ProjectDoc & { id: string }) | null> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  if (userId != null && data.userId !== userId) return null;
  const project = projectToStore(data, snap.id);
  const images = await getProjectImages(projectId);
  const videos = (data.videoUrls as ProjectVideoRow[]) ?? [];
  const pdfUrls = (data.pdfUrls as ProjectPdfRow[]) ?? [];
  return { ...project, images, videoUrls: videos, pdfUrls } as (ProjectDoc & { id: string });
}

export async function createProject(userId: string, data: Partial<ProjectDoc>): Promise<ProjectDoc & { id: string }> {
  const projectsRef = collection(db(), 'projects');
  const q = query(collection(db(), 'projects'), where('userId', '==', userId));
  const existing = await getDocs(q);
  const sortOrder = existing.size;
  const ref = doc(projectsRef, nextId());
  const payload = stripUndefined({
    userId,
    sortOrder,
    videoUrls: [],
    pdfUrls: [],
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }) as Record<string, unknown>;
  payload.createdAt = serverTimestamp();
  payload.updatedAt = serverTimestamp();
  payload.videoUrls = [];
  payload.pdfUrls = [];
  await setDoc(ref, payload);
  const { videoUrls: _v, createdAt: _c, updatedAt: _u, ...rest } = payload;
  return { ...rest, id: ref.id } as ProjectDoc & { id: string };
}

export async function updateProject(projectId: string, userId: string, data: Partial<ProjectDoc>): Promise<void> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data()?.userId !== userId) return;
  const current = snap.data();
  const videoUrls = current?.videoUrls ?? [];
  const pdfUrls = current?.pdfUrls ?? [];
  const payload = stripUndefined({
    ...data,
    updatedAt: serverTimestamp(),
  }) as Record<string, unknown>;
  payload.updatedAt = serverTimestamp();
  payload.videoUrls = data.videoUrls !== undefined ? data.videoUrls : videoUrls;
  payload.pdfUrls = data.pdfUrls !== undefined ? data.pdfUrls : pdfUrls;
  await updateDoc(ref, payload);
}

export async function deleteProject(projectId: string, userId: string): Promise<void> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data()?.userId !== userId) return;
  const imagesSnap = await getDocs(collection(db(), 'projects', projectId, 'images'));
  const batch = writeBatch(db());
  imagesSnap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(ref);
  await batch.commit();
}

export async function reorderProjects(userId: string, projectIds: string[]): Promise<void> {
  const batch = writeBatch(db());
  projectIds.forEach((id, index) => {
    batch.update(doc(db(), 'projects', id), { sortOrder: index, updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

// ——— Project images (subcollection) ———
export async function getProjectImages(projectId: string): Promise<(ProjectImageDoc & { id: string })[]> {
  const snap = await getDocs(
    query(collection(db(), 'projects', projectId, 'images'), orderBy('sortOrder', 'asc'))
  );
  return snap.docs.map((d) => {
    const data = d.data();
    const createdAt = (data.createdAt as { toDate?: () => Date })?.toDate?.();
    return {
      id: d.id,
      ...data,
      createdAt: createdAt ? createdAt.toISOString() : null,
    } as ProjectImageDoc & { id: string };
  });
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
  }
): Promise<ProjectImageDoc & { id: string }> {
  const projRef = doc(db(), 'projects', projectId);
  const projSnap = await getDoc(projRef);
  if (!projSnap.exists() || projSnap.data()?.userId !== userId) throw new Error('Project not found');
  const imagesRef = collection(db(), 'projects', projectId, 'images');
  const existing = await getDocs(imagesRef);
  const sortOrder = existing.size;
  const newImage = {
    url: data.url,
    thumbnailUrl: data.thumbnailUrl ?? null,
    category: data.category ?? null,
    caption: data.caption ?? null,
    title: data.title ?? null,
    description: data.description ?? null,
    imageCategory: data.imageCategory ?? null,
    sortOrder,
    isCover: data.isCover ?? false,
    createdAt: serverTimestamp(),
  };
  const ref = await addDoc(imagesRef, newImage);
  if (data.isCover) {
    const batch = writeBatch(db());
    existing.docs.forEach((d) => batch.update(d.ref, { isCover: false }));
    await batch.commit();
  }
  return { ...newImage, id: ref.id, createdAt: null } as ProjectImageDoc & { id: string };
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
  }>
): Promise<void> {
  const projRef = doc(db(), 'projects', projectId);
  const projSnap = await getDoc(projRef);
  if (!projSnap.exists() || projSnap.data()?.userId !== userId) return;
  const imgRef = doc(db(), 'projects', projectId, 'images', imageId);
  if (data.isCover) {
    const imagesSnap = await getDocs(collection(db(), 'projects', projectId, 'images'));
    const batch = writeBatch(db());
    imagesSnap.docs.forEach((d) => batch.update(d.ref, { isCover: d.id === imageId }));
    await batch.commit();
  }
  const payload = stripUndefined({ ...data });
  if (Object.keys(payload).length > 0) await updateDoc(imgRef, payload);
}

export async function deleteProjectImage(projectId: string, userId: string, imageId: string): Promise<void> {
  const projRef = doc(db(), 'projects', projectId);
  const projSnap = await getDoc(projRef);
  if (!projSnap.exists() || projSnap.data()?.userId !== userId) return;
  await deleteDoc(doc(db(), 'projects', projectId, 'images', imageId));
}

// ——— Project videos (stored in project doc as array) ———
export async function getProjectVideos(projectId: string): Promise<ProjectVideoRow[]> {
  const snap = await getDoc(doc(db(), 'projects', projectId));
  const list = (snap.data()?.videoUrls as ProjectVideoRow[]) ?? [];
  return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export async function addProjectVideo(
  projectId: string,
  userId: string,
  data: {
    url: string;
    title?: string | null;
    description?: string | null;
    summary?: string | null;
  }
): Promise<ProjectVideoRow> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data()?.userId !== userId) throw new Error('Project not found');
  const videoUrls: ProjectVideoRow[] = (snap.data()?.videoUrls as ProjectVideoRow[]) ?? [];
  const newVideo: ProjectVideoRow = {
    id: nextId(),
    url: data.url,
    title: data.title ?? null,
    description: data.description ?? null,
    summary: data.summary ?? null,
    sortOrder: videoUrls.length,
  };
  await updateDoc(ref, {
    videoUrls: [...videoUrls, newVideo],
    updatedAt: serverTimestamp(),
  });
  return newVideo;
}

export async function updateProjectVideo(
  projectId: string,
  userId: string,
  videoId: string,
  data: Partial<{ url: string; title: string | null; description: string | null; summary: string | null }>
): Promise<void> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data()?.userId !== userId) return;
  const videoUrls: ProjectVideoRow[] = [...((snap.data()?.videoUrls as ProjectVideoRow[]) ?? [])];
  const idx = videoUrls.findIndex((v) => v.id === videoId);
  if (idx === -1) return;
  videoUrls[idx] = { ...videoUrls[idx], ...data };
  await updateDoc(ref, { videoUrls, updatedAt: serverTimestamp() });
}

export async function deleteProjectVideo(projectId: string, userId: string, videoId: string): Promise<void> {
  const ref = doc(db(), 'projects', projectId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data()?.userId !== userId) return;
  const videoUrls: ProjectVideoRow[] = ((snap.data()?.videoUrls as ProjectVideoRow[]) ?? []).filter(
    (v) => v.id !== videoId
  );
  await updateDoc(ref, { videoUrls, updatedAt: serverTimestamp() });
}

// ——— Public portfolio ———
export async function getPublicPortfolioByUsername(
  username: string
): Promise<
  | {
      username: string;
      profile: (ProfileDoc & { id: string }) | null;
      projects: (ProjectDoc & { id: string; images?: (ProjectImageDoc & { id: string })[]; pdfUrls?: ProjectPdfRow[] })[];
    }
  | { error: string }
> {
  const normalized = username.trim().toLowerCase();
  let usersSnap = await getDocs(
    query(collection(db(), 'users'), where('usernameLower', '==', normalized))
  );
  if (usersSnap.empty) {
    usersSnap = await getDocs(
      query(collection(db(), 'users'), where('username', '==', username.trim()))
    );
  }
  if (usersSnap.empty) return { error: 'Portfolio not found' };
  const userId = usersSnap.docs[0].id;
  const profileSnap = await getDoc(doc(db(), 'profiles', userId));
  const profile = profileSnap.exists()
    ? ({ id: profileSnap.id, ...profileSnap.data() } as ProfileDoc & { id: string })
    : null;
  const projectsSnap = await getDocs(
    query(
      collection(db(), 'projects'),
      where('userId', '==', userId),
      where('isPublished', '==', true)
    )
  );
  const docsSorted = [...projectsSnap.docs].sort(
    (a, b) => ((a.data().sortOrder as number) ?? 0) - ((b.data().sortOrder as number) ?? 0)
  );
  const projects: (ProjectDoc & { id: string; images?: (ProjectImageDoc & { id: string })[]; pdfUrls?: ProjectPdfRow[] })[] = [];
  for (const d of docsSorted) {
    const data = d.data();
    const images = await getProjectImages(d.id);
    const videoUrls = (data.videoUrls as ProjectVideoRow[]) ?? [];
    const pdfUrls = (data.pdfUrls as ProjectPdfRow[]) ?? [];
    projects.push({
      ...projectToStore(data, d.id),
      id: d.id,
      images,
      videoUrls,
      pdfUrls,
    });
  }
  return { username, profile, projects };
}

// ——— Demo Portfolio (Admin only) ———
export async function getDemoPortfolio(): Promise<PublicPortfolioData | null> {
  const ref = doc(db(), 'demo_portfolio', 'data');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  return data as PublicPortfolioData;
}

/** Make payload Firestore-safe: no undefined, no unsupported types. */
function toFirestoreValue(value: unknown): unknown {
  if (value === undefined) return null;
  if (value === null) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.map(toFirestoreValue);
  // Firestore Timestamp has toDate; leave it so write works. Plain Date → ISO string.
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') return value;
  if (value instanceof Date) return value.toISOString();
  const obj: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === undefined) continue;
    obj[k] = toFirestoreValue(v);
  }
  return obj;
}

export async function saveDemoPortfolio(data: PublicPortfolioData, userId: string): Promise<void> {
  const ref = doc(db(), 'demo_portfolio', 'data');
  const payload = toFirestoreValue({
    username: data.username ?? '',
    profile: data.profile ?? null,
    projects: data.projects ?? [],
    updatedBy: userId,
  }) as Record<string, unknown>;
  payload.updatedAt = serverTimestamp();
  await setDoc(ref, payload, { merge: true });
}

// ——— Static Pages (About / Privacy / Contact / FAQ) ———

export type StaticPageBlock =
  | { type: 'text'; content: string; contentAr?: string; contentEn?: string }
  | { type: 'image'; url: string; caption?: string }
  | { type: 'heading'; content: string; contentAr?: string; contentEn?: string }
  | { type: 'link'; label: string; url: string; labelAr?: string; labelEn?: string };

export type FaqItem = {
  id: string;
  questionAr: string;
  questionEn: string;
  blocks: StaticPageBlock[];
};

export type StaticPageDoc = {
  slug: 'about' | 'privacy' | 'contact';
  titleAr: string;
  titleEn: string;
  blocks: StaticPageBlock[];
  updatedAt?: string | null;
  updatedBy?: string | null;
};

export type FaqPageDoc = {
  titleAr: string;
  titleEn: string;
  items: FaqItem[];
  updatedAt?: string | null;
  updatedBy?: string | null;
};

export async function getStaticPage(slug: 'about' | 'privacy' | 'contact'): Promise<StaticPageDoc | null> {
  const snap = await getDoc(doc(db(), 'static_pages', slug));
  if (!snap.exists()) return null;
  const data = snap.data();
  return { ...data, slug } as StaticPageDoc;
}

export async function saveStaticPage(slug: 'about' | 'privacy' | 'contact', data: Omit<StaticPageDoc, 'slug' | 'updatedAt' | 'updatedBy'>, userId: string): Promise<void> {
  const ref = doc(db(), 'static_pages', slug);
  const payload = toFirestoreValue({ ...data, slug, updatedBy: userId }) as Record<string, unknown>;
  payload.updatedAt = serverTimestamp();
  await setDoc(ref, payload, { merge: true });
}

export async function getFaqPage(): Promise<FaqPageDoc | null> {
  const snap = await getDoc(doc(db(), 'static_pages', 'faq'));
  if (!snap.exists()) return null;
  return snap.data() as FaqPageDoc;
}

export async function saveFaqPage(data: Omit<FaqPageDoc, 'updatedAt' | 'updatedBy'>, userId: string): Promise<void> {
  const ref = doc(db(), 'static_pages', 'faq');
  const payload = toFirestoreValue({ ...data, updatedBy: userId }) as Record<string, unknown>;
  payload.updatedAt = serverTimestamp();
  await setDoc(ref, payload, { merge: true });
}

// ——— Contact Messages ———

export type ContactSubject = 'inquiry' | 'technical' | 'suggestion' | 'report';

export type ThreadEntry = {
  sender: 'admin' | 'user';
  text: string;
  sentAt: string | null;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  isRead: boolean;
  createdAt: string | null;
  replies: ThreadEntry[];
  hasUnreadAdminReply: boolean;
  hasUnreadUserReply: boolean;
  // Legacy fields kept for backward-compat read (old docs in Firestore)
  adminReply?: { text: string; sentAt: string | null } | null;
  userReply?: { text: string; sentAt: string | null } | null;
  adminReplyRead?: boolean;
};

export async function saveContactMessage(data: Omit<ContactMessage, 'id' | 'isRead' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db(), 'contact_messages'), {
    ...data,
    isRead: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

function parseTimestamp(val: unknown): string | null {
  if (!val) return null;
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return null;
}

function docToContactMessage(d: { id: string; data: () => Record<string, unknown> }): ContactMessage {
  const data = d.data();

  // Parse new replies array
  const rawReplies = Array.isArray(data.replies) ? (data.replies as Record<string, unknown>[]) : [];
  const replies: ThreadEntry[] = rawReplies.map((r) => ({
    sender: (r.sender as 'admin' | 'user') ?? 'admin',
    text: (r.text as string) ?? '',
    sentAt: parseTimestamp(r.sentAt),
  }));

  // Migrate legacy adminReply / userReply into replies if replies is empty
  if (replies.length === 0) {
    const legacyAdmin = data.adminReply as { text?: string; sentAt?: unknown } | null;
    const legacyUser = data.userReply as { text?: string; sentAt?: unknown } | null;
    if (legacyAdmin?.text) {
      replies.push({ sender: 'admin', text: legacyAdmin.text, sentAt: parseTimestamp(legacyAdmin.sentAt) });
    }
    if (legacyUser?.text) {
      replies.push({ sender: 'user', text: legacyUser.text, sentAt: parseTimestamp(legacyUser.sentAt) });
    }
  }

  const lastAdminReply = [...replies].reverse().find((r) => r.sender === 'admin') ?? null;
  const lastUserReply = [...replies].reverse().find((r) => r.sender === 'user') ?? null;

  return {
    id: d.id,
    name: (data.name as string) ?? '',
    email: (data.email as string) ?? '',
    subject: (data.subject as ContactSubject) ?? 'inquiry',
    message: (data.message as string) ?? '',
    isRead: (data.isRead as boolean) ?? false,
    createdAt: parseTimestamp(data.createdAt),
    replies,
    hasUnreadAdminReply: (data.hasUnreadAdminReply as boolean) ?? false,
    hasUnreadUserReply: (data.hasUnreadUserReply as boolean) ?? false,
    // Keep legacy fields for any code still referencing them
    adminReply: lastAdminReply ? { text: lastAdminReply.text, sentAt: lastAdminReply.sentAt } : null,
    userReply: lastUserReply ? { text: lastUserReply.text, sentAt: lastUserReply.sentAt } : null,
    adminReplyRead: !(data.hasUnreadAdminReply as boolean),
  };
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  const snap = await getDocs(
    query(collection(db(), 'contact_messages'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map((d) => docToContactMessage({ id: d.id, data: () => d.data() as Record<string, unknown> }));
}

export function subscribeContactMessages(
  callback: (messages: ContactMessage[]) => void
): () => void {
  const q = query(collection(db(), 'contact_messages'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => docToContactMessage({ id: d.id, data: () => d.data() as Record<string, unknown> })));
  });
}

export function subscribeContactMessagesByIds(
  ids: string[],
  callback: (messages: ContactMessage[]) => void
): () => void {
  if (ids.length === 0) { callback([]); return () => {}; }
  const q = query(
    collection(db(), 'contact_messages'),
    where('__name__', 'in', ids.slice(0, 10))
  );
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs
      .map((d) => docToContactMessage({ id: d.id, data: () => d.data() as Record<string, unknown> }))
      .sort((a, b) => {
        if (!a.createdAt || !b.createdAt) return 0;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    callback(msgs);
  });
}

export async function saveUserReply(messageId: string, replyText: string): Promise<void> {
  await updateDoc(doc(db(), 'contact_messages', messageId), {
    replies: arrayUnion({ sender: 'user', text: replyText, sentAt: new Date().toISOString() }),
    hasUnreadAdminReply: true,
    // Clear legacy field
    userReply: null,
  });
}

export async function markAdminReplyRead(messageId: string): Promise<void> {
  await updateDoc(doc(db(), 'contact_messages', messageId), { hasUnreadAdminReply: false });
}

export async function markMessageRead(messageId: string): Promise<void> {
  await updateDoc(doc(db(), 'contact_messages', messageId), { isRead: true });
}

export async function markUserReplyRead(messageId: string): Promise<void> {
  await updateDoc(doc(db(), 'contact_messages', messageId), { hasUnreadUserReply: false });
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  await deleteDoc(doc(db(), 'contact_messages', messageId));
}

export type AdminReply = {
  text: string;
  sentAt: string | null;
};

export async function replyToContactMessage(messageId: string, replyText: string): Promise<void> {
  await updateDoc(doc(db(), 'contact_messages', messageId), {
    replies: arrayUnion({ sender: 'admin', text: replyText, sentAt: new Date().toISOString() }),
    isRead: true,
    hasUnreadUserReply: true,
    // Clear legacy field
    adminReply: null,
  });
}
