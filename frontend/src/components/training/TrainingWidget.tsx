'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TRAINING_PHASES, TRAINING_TASKS } from '@/lib/training/training-config';
import { trainingTranslations } from '@/lib/training/training.translations';
import type { TrainingTaskId } from '@/lib/training/training-config';
import type { UseTrainingResult } from '@/lib/training/useTraining';

const TOTAL_TASKS = 11;

type Locale = 'ar' | 'en';

interface TrainingWidgetProps {
  locale: Locale;
  training: UseTrainingResult;
  onTaskStart?: () => void;
}

export function TrainingWidget({ locale, training, onTaskStart }: TrainingWidgetProps) {
  const router = useRouter();
  const t = trainingTranslations[locale];
  const {
    completedTasks,
    completedCount,
    nextTaskId,
    startTask,
    getTaskPath,
    firstProjectId,
    setDismissed,
  } = training;

  const handleTaskClick = (taskId: TrainingTaskId) => {
    const path = getTaskPath(taskId, firstProjectId);
    startTask(taskId);
    onTaskStart?.();
    router.push(path);
  };

  const handleDismiss = () => {
    setDismissed(true);
  };

  const isCurrent = (taskId: TrainingTaskId) => nextTaskId === taskId;
  const isCompleted = (taskId: TrainingTaskId) => completedTasks.includes(taskId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-black/10 dark:border-white/10 bg-neutral-100/80 dark:bg-neutral-800/80 p-3 shadow-sm"
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-sm font-semibold text-stone-700 dark:text-stone-300">
          {t.widgetTitle}
        </span>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={t.dismiss}
          className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-0.5 rounded"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-stone-500 dark:text-stone-400 mb-1">
          <span>{t.progressLabel}</span>
          <span>{completedCount} / {TOTAL_TASKS}</span>
        </div>
        <div className="h-1.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-teal-500 dark:bg-teal-400"
            initial={false}
            animate={{ width: `${(completedCount / TOTAL_TASKS) * 100}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>
      </div>

      {/* Task list by phase */}
      <ul className="space-y-2 text-sm">
        {TRAINING_PHASES.map((phase) => {
          const phaseTasks = TRAINING_TASKS.filter((t) => t.phase === phase.id);
          const phaseTitleKey = phase.id === 1 ? 'phase1Title' : phase.id === 2 ? 'phase2Title' : 'phase3Title';
          const phaseTitle = t[phaseTitleKey as keyof typeof t];
          return (
            <li key={phase.id}>
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 mb-1">
                <span>{phase.emoji}</span>
                <span className="font-medium">{phaseTitle}</span>
              </div>
              <ul className="space-y-0.5">
                {phaseTasks.map((task) => {
                  const done = isCompleted(task.id);
                  const current = isCurrent(task.id);
                  const titleKey = `${task.id}_title` as keyof typeof t;
                  const title = typeof t[titleKey] === 'string' ? (t[titleKey] as string) : task.id;
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => handleTaskClick(task.id)}
                        className={`
                          w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-start transition-colors
                          ${current ? 'bg-teal-500/15 dark:bg-teal-400/15 ring-1 ring-teal-500/30' : ''}
                          ${done ? 'opacity-70 hover:opacity-100' : 'hover:bg-black/5 dark:hover:bg-white/5'}
                        `}
                      >
                        <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center border border-stone-300 dark:border-stone-600">
                          {done ? (
                            <span className="text-teal-600 dark:text-teal-400 font-bold">✓</span>
                          ) : current ? (
                            <motion.span
                              className="w-2 h-2 rounded-full bg-teal-500"
                              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                              transition={{ repeat: Infinity, duration: 1.5 }}
                            />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600" />
                          )}
                        </span>
                        <span className="truncate">{title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
