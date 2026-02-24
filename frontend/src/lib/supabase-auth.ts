'use client';

const hasFirebase =
  typeof process !== 'undefined' && !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

/** When true: Firebase Auth (email + Google) is used. When false: local admin only. */
export const isSupabaseEnabled = hasFirebase;

const STORAGE_KEY = 'archfolio_local_user';

export const LOCAL_ADMIN_EMAIL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_LOCAL_ADMIN_EMAIL) || 'admin@local.dev';
export const LOCAL_ADMIN_PASSWORD =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_LOCAL_ADMIN_PASSWORD) || 'admin';
export const LOCAL_ADMIN_ID = 'local-admin';
export const ADMIN_EMAIL = 'mrvoroo@gmail.com';

export type AuthUser = {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  username?: string | null;
  isAdmin?: boolean;
};

export function isAdminUser(user: AuthUser | null): boolean {
  if (!user?.email) return false;
  return user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() || user.id === LOCAL_ADMIN_ID;
}

function isLocalAdminCredentials(email: string, password: string): boolean {
  const e = email.trim().toLowerCase();
  const p = password.trim();
  const wantEmail = (LOCAL_ADMIN_EMAIL || 'admin@local.dev').toLowerCase();
  const wantPass = LOCAL_ADMIN_PASSWORD || 'admin';
  return e === wantEmail && p === wantPass;
}

export function isLocalEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

export function getLocalAdminUser(): AuthUser {
  return {
    id: LOCAL_ADMIN_ID,
    email: LOCAL_ADMIN_EMAIL,
    displayName: 'Local Admin',
    photoURL: null,
    username: 'admin',
    isAdmin: true,
  };
}

function storeLocalUser(user: AuthUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  else window.sessionStorage.removeItem(STORAGE_KEY);
}

function getStoredLocalUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export async function signUpWithEmail(email: string, password: string, username?: string): Promise<AuthUser> {
  if (hasFirebase) {
    const firebaseAuth = await import('@/lib/firebase-auth');
    return firebaseAuth.signUpWithEmail(email, password, username);
  }
  throw new Error('التسجيل غير متاح في النسخة المحلية. استخدم تسجيل الدخول بحساب الأدمن.');
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  if (hasFirebase) {
    const firebaseAuth = await import('@/lib/firebase-auth');
    return firebaseAuth.signInWithEmail(email, password);
  }
  if (isLocalAdminCredentials(email, password)) {
    const user = getLocalAdminUser();
    storeLocalUser(user);
    return user;
  }
  throw new Error('في النسخة المحلية يمكنك الدخول فقط بحساب الأدمن: ' + LOCAL_ADMIN_EMAIL + ' / admin');
}

export async function signInWithGoogle(): Promise<AuthUser> {
  if (hasFirebase) {
    const firebaseAuth = await import('@/lib/firebase-auth');
    return firebaseAuth.signInWithGoogle();
  }
  throw new Error('تسجيل الدخول بـ Google غير متاح في النسخة بدون Firebase.');
}

export async function signOut(): Promise<void> {
  if (hasFirebase) {
    const firebaseAuth = await import('@/lib/firebase-auth');
    await firebaseAuth.signOut();
    return;
  }
  storeLocalUser(null);
}

export function subscribeToAuth(callback: (user: AuthUser | null) => void): () => void {
  if (!hasFirebase) {
    const user = getStoredLocalUser();
    callback(user);
    return () => {};
  }
  let unsub: (() => void) | null = null;
  void import('@/lib/firebase-auth').then((m) => {
    unsub = m.subscribeToAuth(callback);
  });
  return () => {
    unsub?.();
  };
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  if (hasFirebase) {
    const firebaseAuth = await import('@/lib/firebase-auth');
    return firebaseAuth.getCurrentAuthUser();
  }
  return getStoredLocalUser();
}
