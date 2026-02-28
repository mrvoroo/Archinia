/**
 * Training System — static config for 11 tasks in 3 phases.
 * Do not store in Firestore; this is code-only.
 */

export const TRAINING_PHASES = [
  { id: 1, emoji: "🪪" },
  { id: 2, emoji: "📐" },
  { id: 3, emoji: "🌍" },
] as const;

export const TRAINING_TASK_IDS = [
  "task_username",
  "task_avatar",
  "task_bio",
  "task_social",
  "task_project",
  "task_images",
  "task_category",
  "task_cover",
  "task_template",
  "task_publish",
  "task_share",
] as const;

export type TrainingTaskId = (typeof TRAINING_TASK_IDS)[number];

export interface TrainingTaskConfig {
  id: TrainingTaskId;
  phase: 1 | 2 | 3;
  path: string;
  targetSelector: string; // data-training-id value
}

export const TRAINING_TASKS: TrainingTaskConfig[] = [
  { id: "task_username", phase: 1, path: "/dashboard/profile", targetSelector: "task_username" },
  { id: "task_avatar", phase: 1, path: "/dashboard/profile", targetSelector: "task_avatar" },
  { id: "task_bio", phase: 1, path: "/dashboard/profile", targetSelector: "task_bio" },
  { id: "task_social", phase: 1, path: "/dashboard/profile", targetSelector: "task_social" },
  { id: "task_project", phase: 2, path: "/dashboard/projects/new", targetSelector: "task_project" },
  { id: "task_images", phase: 2, path: "/dashboard/projects/[id]", targetSelector: "task_images" },
  { id: "task_category", phase: 2, path: "/dashboard/projects/[id]", targetSelector: "task_category" },
  { id: "task_cover", phase: 2, path: "/dashboard/projects/[id]", targetSelector: "task_cover" },
  { id: "task_template", phase: 3, path: "/dashboard/profile", targetSelector: "task_template" },
  { id: "task_publish", phase: 3, path: "/dashboard/profile", targetSelector: "task_publish" },
  { id: "task_share", phase: 3, path: "/dashboard", targetSelector: "task_share" },
];

export const TOTAL_TASKS = TRAINING_TASKS.length;
