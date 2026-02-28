'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrainingWidget } from './TrainingWidget';
import { trainingTranslations } from '@/lib/training/training.translations';
import type { UseTrainingResult } from '@/lib/training/useTraining';

const TOTAL_TASKS = 11;

type Locale = 'ar' | 'en';

interface TrainingMobileBarProps {
  locale: Locale;
  training: UseTrainingResult;
}

export function TrainingMobileBar({ locale, training }: TrainingMobileBarProps) {
  const [open, setOpen] = useState(false);
  const t = trainingTranslations[locale];
  const { completedCount, isDismissed, setDismissed } = training;

  if (isDismissed) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-[9000] lg:hidden safe-area-pb p-2 bg-background/95 border-t border-black/10 dark:border-white/10">
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="w-full py-2 text-sm text-teal-600 dark:text-teal-400 font-medium"
        >
          {t.showAgain}
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Trigger bar — always visible on mobile with subtle glow */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 right-4 z-[9000] lg:hidden flex items-center gap-3 rounded-xl border border-teal-400/30 dark:border-teal-400/40 bg-white dark:bg-stone-900 p-3 touch-manipulation ring-2 ring-teal-400/25 dark:ring-teal-400/30 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08),0_0_24px_rgba(20,184,166,0.2)] dark:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3),0_0_28px_rgba(45,212,191,0.18)]"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <span className="shrink-0 w-9 h-9 rounded-full bg-teal-500/25 dark:bg-teal-400/25 flex items-center justify-center text-teal-600 dark:text-teal-400 font-bold text-sm shadow-[0_0_12px_rgba(20,184,166,0.35)]">
          {completedCount}/{TOTAL_TASKS}
        </span>
        <span className="flex-1 text-start text-sm font-medium text-stone-700 dark:text-stone-300">
          {t.widgetTitle}
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-stone-500">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Bottom sheet */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9100] bg-black/50 lg:hidden"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 right-0 bottom-0 z-[9101] lg:hidden max-h-[85vh] rounded-t-2xl border-t border-black/10 dark:border-white/10 bg-neutral-100 dark:bg-neutral-900 shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="shrink-0 flex items-center justify-between p-3 border-b border-black/10 dark:border-white/10">
                <span className="font-semibold text-stone-800 dark:text-stone-200">{t.widgetTitle}</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={locale === 'ar' ? 'إغلاق' : 'Close'}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <TrainingWidget locale={locale} training={training} onTaskStart={() => setOpen(false)} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
