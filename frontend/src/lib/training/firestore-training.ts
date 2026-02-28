'use client';

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirestoreDb } from '@/lib/firebase';
import type { TrainingTaskId } from './training-config';

export interface TrainingProgressDoc {
  completedTasks: string[];
  dismissedForever: boolean;
  lastUpdated: { toDate: () => Date } | unknown;
}


const DEFAULT_PROGRESS = {
  completedTasks: [] as TrainingTaskId[],
  dismissedForever: false,
  lastUpdated: null as Date | null,
};

/**
 * Get training progress for a user.
 * Path: users/{userId}/training_progress/main
 * On permission error (e.g. rules not deployed), returns default so app does not crash.
 */
export async function getTrainingProgress(userId: string): Promise<{
  completedTasks: TrainingTaskId[];
  dismissedForever: boolean;
  lastUpdated: Date | null;
}> {
  try {
    const d = getFirestoreDb();
    if (!d) return DEFAULT_PROGRESS;
    const ref = doc(d, 'users', userId, 'training_progress', 'main');
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { ...DEFAULT_PROGRESS };
    }
    const data = snap.data();
    const completedTasks = Array.isArray(data?.completedTasks)
      ? (data.completedTasks as string[]).filter((id): id is TrainingTaskId =>
          typeof id === 'string' && id.startsWith('task_')
        )
      : [];
    const lastUpdated = data?.lastUpdated && typeof (data.lastUpdated as { toDate?: () => Date }).toDate === 'function'
      ? (data.lastUpdated as { toDate: () => Date }).toDate()
      : null;
    return {
      completedTasks: completedTasks as TrainingTaskId[],
      dismissedForever: !!data?.dismissedForever,
      lastUpdated,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

/**
 * Save completed tasks and/or dismissed state.
 * Silently no-op on permission error so app does not crash.
 */
export async function setTrainingProgress(
  userId: string,
  updates: {
    completedTasks?: string[];
    dismissedForever?: boolean;
  }
): Promise<void> {
  try {
    const d = getFirestoreDb();
    if (!d) return;
    const ref = doc(d, 'users', userId, 'training_progress', 'main');
    const snap = await getDoc(ref);
    const existing = snap.exists() ? snap.data() : {};
    const completedTasks = updates.completedTasks ?? existing?.completedTasks ?? [];
    const dismissedForever = updates.dismissedForever ?? existing?.dismissedForever ?? false;
    await setDoc(
      ref,
      {
        completedTasks,
        dismissedForever,
        lastUpdated: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // e.g. Missing or insufficient permissions — rules not deployed
  }
}

/**
 * Mark a single task as completed (add to list if not already).
 */
export async function markTaskCompleted(userId: string, taskId: TrainingTaskId): Promise<void> {
  const { completedTasks } = await getTrainingProgress(userId);
  if (completedTasks.includes(taskId)) return;
  await setTrainingProgress(userId, {
    completedTasks: [...completedTasks, taskId],
  });
}

/**
 * Set dismissed forever (user hid the widget from settings).
 */
export async function setTrainingDismissedForever(userId: string, value: boolean): Promise<void> {
  await setTrainingProgress(userId, { dismissedForever: value });
}
