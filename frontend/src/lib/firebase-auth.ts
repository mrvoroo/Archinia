"use client";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseApp } from "@/lib/firebase";
import { getFirestoreDb } from "@/lib/firebase";
import type { AuthUser } from "./supabase-auth";
import { ADMIN_EMAIL } from "./supabase-auth";

function mapFirebaseUser(fb: FirebaseUser, username?: string | null): AuthUser {
  const email = fb.email ?? null;
  const isAdmin = email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  return {
    id: fb.uid,
    email,
    displayName: fb.displayName ?? null,
    photoURL: fb.photoURL ?? null,
    username: username ?? null,
    isAdmin,
  };
}

async function getUsernameFromFirestore(uid: string): Promise<string | null> {
  const db = getFirestoreDb();
  if (!db) return null;
  const userSnap = await getDoc(doc(db, "users", uid));
  const userData = userSnap.data();
  const fromUsers = (userData?.username as string)?.trim() || null;
  if (fromUsers) return fromUsers;
  const profileSnap = await getDoc(doc(db, "profiles", uid));
  const profileData = profileSnap.data();
  return (profileData?.username as string)?.trim() || null;
}

async function ensureUserAndProfile(
  uid: string,
  email: string,
  username?: string | null,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  const now = serverTimestamp();
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  const payload: Record<string, unknown> = { email, updatedAt: now };
  if (!userSnap.exists()) payload.createdAt = now;
  if (username !== undefined && username !== null) {
    const trimmed = username.trim() || null;
    payload.username = trimmed;
    payload.usernameLower = trimmed ? trimmed.toLowerCase() : null;
  }
  await setDoc(userRef, payload, { merge: true });
  const profileRef = doc(db, "profiles", uid);
  const profileSnap = await getDoc(profileRef);
  if (!profileSnap.exists()) {
    await setDoc(profileRef, {
      locale: "ar",
      isPublic: false,
      createdAt: now,
      updatedAt: now,
    });
  }
}

function mapAuthError(code: string): string {
  const messages: Record<string, string> = {
    "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة.",
    "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
    "auth/user-disabled": "هذا الحساب معطّل.",
    "auth/email-already-in-use": "EMAIL_ALREADY_REGISTERED",
    "auth/weak-password": "كلمة المرور ضعيفة (6 أحرف على الأقل).",
    "auth/operation-not-allowed": "طريقة تسجيل الدخول غير مفعّلة.",
    "auth/popup-closed-by-user": "تم إغلاق نافذة تسجيل الدخول.",
    "auth/popup-blocked": "المنبثقة تم حظرها. سمح للموقع بالنوافذ المنبثقة.",
  };
  return messages[code] ?? code;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthUser> {
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");
  const auth = getAuth(app);
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const username = await getUsernameFromFirestore(cred.user.uid);
    return mapFirebaseUser(cred.user, username);
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code: string }).code)
        : "";
    throw new Error(
      mapAuthError(code) ||
        (err instanceof Error ? err.message : "فشل تسجيل الدخول"),
    );
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  username?: string,
): Promise<AuthUser> {
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");
  const auth = getAuth(app);
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    await ensureUserAndProfile(
      cred.user.uid,
      cred.user.email ?? email.trim(),
      username?.trim() || null,
    );
    return mapFirebaseUser(cred.user, username?.trim() || null);
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code: string }).code)
        : "";
    throw new Error(
      mapAuthError(code) ||
        (err instanceof Error ? err.message : "فشل إنشاء الحساب"),
    );
  }
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    await ensureUserAndProfile(result.user.uid, result.user.email ?? "", null);
    const username = await getUsernameFromFirestore(result.user.uid);
    return mapFirebaseUser(result.user, username);
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code: string }).code)
        : "";
    throw new Error(
      mapAuthError(code) ||
        (err instanceof Error ? err.message : "فشل تسجيل الدخول بـ Google"),
    );
  }
}

export async function signOut(): Promise<void> {
  const app = getFirebaseApp();
  if (!app) return;
  const auth = getAuth(app);
  await firebaseSignOut(auth);
}

export function subscribeToAuth(
  callback: (user: AuthUser | null) => void,
): () => void {
  const app = getFirebaseApp();
  if (!app) {
    callback(null);
    return () => {};
  }
  const auth = getAuth(app);
  const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    const username = await getUsernameFromFirestore(fbUser.uid);
    callback(mapFirebaseUser(fbUser, username));
  });
  return () => unsubscribe();
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  const app = getFirebaseApp();
  if (!app) return null;
  const auth = getAuth(app);
  const fbUser = auth.currentUser;
  if (!fbUser) return null;
  const username = await getUsernameFromFirestore(fbUser.uid);
  return mapFirebaseUser(fbUser, username);
}
