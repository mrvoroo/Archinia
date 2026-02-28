'use client';

import { useState, useEffect, useCallback } from 'react';
import { getProfileData } from '@/lib/data-service';
import { getProjectsList } from '@/lib/data-service';
import { getTrainingProgress, markTaskCompleted, setTrainingDismissedForever } from './firestore-training';
import { computeCompletedTasksFromData, getNextTaskId } from './training-service';
import { TRAINING_TASKS, type TrainingTaskId } from './training-config';
import type { ProfileDoc } from '@/lib/supabase-db';
import type { ProjectDoc } from '@/lib/supabase-db';

export interface UseTrainingResult {
  completedTasks: TrainingTaskId[];
  completedCount: number;
  nextTaskId: TrainingTaskId | null;
  activeTaskId: TrainingTaskId | null;
  setActiveTaskId: (id: TrainingTaskId | null) => void;
  isDismissed: boolean;
  setDismissed: (value: boolean) => void;
  markDone: (taskId: TrainingTaskId) => Promise<void>;
  startTask: (taskId: TrainingTaskId) => void;
  getTaskPath: (taskId: TrainingTaskId, firstProjectId: string | null) => string;
  firstProjectId: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

export function useTraining(userId: string | null, pathname?: string | null): UseTrainingResult {
  const [storedProgress, setStoredProgress] = useState<{
    completedTasks: TrainingTaskId[];
    dismissedForever: boolean;
  }>({ completedTasks: [], dismissedForever: false });
  const [profile, setProfile] = useState<(ProfileDoc & { id: string }) | null>(null);
  const [projects, setProjects] = useState<(ProjectDoc & { id: string })[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<TrainingTaskId | null>(null);
  const [pendingTaskId, setPendingTaskId] = useState<TrainingTaskId | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [progress, profileData, projectList] = await Promise.all([
        getTrainingProgress(userId).catch(() => ({ completedTasks: [], dismissedForever: false, lastUpdated: null })),
        getProfileData(userId).catch(() => null),
        getProjectsList(userId).catch(() => []),
      ]);
      setStoredProgress({ completedTasks: progress.completedTasks, dismissedForever: progress.dismissedForever });
      setProfile(profileData);
      setProjects(projectList);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const completedTasks = computeCompletedTasksFromData(
    profile,
    projects,
    storedProgress.completedTasks
  );

  const completedCount = completedTasks.length;
  const nextTaskId = getNextTaskId(completedTasks);
  const firstProjectId = projects.length > 0 ? projects[0].id : null;

  const getTaskPath = useCallback(
    (taskId: TrainingTaskId, firstProjId: string | null): string => {
      const config = TRAINING_TASKS.find((t) => t.id === taskId);
      if (!config) return '/dashboard';
      let path = config.path;
      if (path.includes('[id]') && firstProjId) {
        path = path.replace('[id]', firstProjId);
      }
      return path;
    },
    []
  );

  // Show spotlight only when we're on the task's page (so popup doesn't load before navigation)
  useEffect(() => {
    if (!pathname || !pendingTaskId) return;
    const config = TRAINING_TASKS.find((t) => t.id === pendingTaskId);
    if (!config) return;
    const normalizedPath = pathname.replace(/\/$/, '') || '/';
    const isProjectEditPath = config.path.includes('[id]');
    const pathMatches =
      isProjectEditPath
        ? normalizedPath.startsWith('/dashboard/projects/') && normalizedPath !== '/dashboard/projects/new'
        : normalizedPath === (config.path.replace(/\/$/, '') || '/') || pathname.startsWith(config.path + '?');
    if (pathMatches) {
      setActiveTaskId(pendingTaskId);
      setPendingTaskId(null);
    }
  }, [pathname, pendingTaskId]);

  const markDone = useCallback(
    async (taskId: TrainingTaskId) => {
      if (!userId) return;
      await markTaskCompleted(userId, taskId);
      setStoredProgress((prev) => ({
        ...prev,
        completedTasks: prev.completedTasks.includes(taskId)
          ? prev.completedTasks
          : [...prev.completedTasks, taskId],
      }));
      setActiveTaskId(null);
    },
    [userId]
  );

  const setDismissed = useCallback(
    async (value: boolean) => {
      if (!userId) return;
      await setTrainingDismissedForever(userId, value);
      setStoredProgress((prev) => ({ ...prev, dismissedForever: value }));
    },
    [userId]
  );

  const startTask = useCallback((taskId: TrainingTaskId) => {
    setPendingTaskId(taskId);
  }, []);

  return {
    completedTasks,
    completedCount,
    nextTaskId,
    activeTaskId,
    setActiveTaskId,
    isDismissed: storedProgress.dismissedForever,
    setDismissed,
    markDone,
    startTask,
    getTaskPath,
    firstProjectId,
    loading,
    refresh: load,
  };
}
