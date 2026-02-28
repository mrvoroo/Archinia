'use client';

import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { trainingTranslations } from '@/lib/training/training.translations';
import type { TrainingTaskId } from '@/lib/training/training-config';
import type { UseTrainingResult } from '@/lib/training/useTraining';

type Locale = 'ar' | 'en';

interface TrainingSpotlightProps {
  locale: Locale;
  taskId: TrainingTaskId;
  training: UseTrainingResult;
}

const SPOTLIGHT_PADDING = 12;
const SHOW_DELAY_MS = 400;

export function TrainingSpotlight({ locale, taskId, training }: TrainingSpotlightProps) {
  const t = trainingTranslations[locale];
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [ready, setReady] = useState(false);

  const titleKey = `${taskId}_title` as keyof typeof t;
  const descKey = `${taskId}_description` as keyof typeof t;
  const tipsKey = `${taskId}_tips` as keyof typeof t;
  const title = typeof t[titleKey] === 'string' ? (t[titleKey] as string) : taskId;
  const description = typeof t[descKey] === 'string' ? (t[descKey] as string) : '';
  const tipsRaw = t[tipsKey];
  const tips = Array.isArray(tipsRaw) ? [...tipsRaw] : [];

  const updateTarget = useCallback(() => {
    const el = document.querySelector(`[data-training-id="${taskId}"]`);
    if (el) {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
    } else {
      setTargetRect(null);
    }
  }, [taskId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setReady(true);
      updateTarget();
    }, SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [updateTarget]);

  useEffect(() => {
    if (!ready) return;
    const raf = requestAnimationFrame(updateTarget);
    window.addEventListener('resize', updateTarget);
    const interval = setInterval(updateTarget, 400);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateTarget);
      clearInterval(interval);
    };
  }, [ready, updateTarget]);

  const handleDone = () => {
    training.markDone(taskId);
    training.setActiveTaskId(null);
  };

  const handleSkip = () => {
    training.setActiveTaskId(null);
  };

  if (typeof document === 'undefined' || !ready) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const cardAtBottom = isMobile || !targetRect;

  const overlay = (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998]"
        style={{ pointerEvents: 'none' }}
      >
        {/* Overlay using 4 strips so the "hole" does NOT capture clicks — user can interact with target */}
        {targetRect ? (
          <>
            <div className="absolute inset-0 bg-black/60 pointer-events-auto" style={{ top: 0, left: 0, right: 0, height: Math.max(0, targetRect.top - SPOTLIGHT_PADDING) }} aria-hidden />
            <div className="absolute bg-black/60 pointer-events-auto" style={{ left: 0, top: targetRect.top - SPOTLIGHT_PADDING, width: Math.max(0, targetRect.left - SPOTLIGHT_PADDING), height: targetRect.height + SPOTLIGHT_PADDING * 2 }} aria-hidden />
            <div className="absolute bg-black/60 pointer-events-auto" style={{ right: 0, left: targetRect.right + SPOTLIGHT_PADDING, top: targetRect.top - SPOTLIGHT_PADDING, height: targetRect.height + SPOTLIGHT_PADDING * 2 }} aria-hidden />
            <div className="absolute inset-0 bg-black/60 pointer-events-auto" style={{ top: targetRect.bottom + SPOTLIGHT_PADDING, left: 0, right: 0, bottom: 0 }} aria-hidden />
          </>
        ) : (
          <div className="absolute inset-0 bg-black/60 pointer-events-auto" aria-hidden />
        )}

        {/* Card: fixed position so it's always visible and clickable; on mobile always at bottom */}
        <div
          className="fixed left-4 right-4 z-[9999] pointer-events-auto"
          style={
            cardAtBottom
              ? { bottom: 16, top: 'auto', maxHeight: 'min(70vh, 420px)' }
              : targetRect
                ? { top: Math.min(targetRect.bottom + SPOTLIGHT_PADDING + 8, typeof window !== 'undefined' ? window.innerHeight - 280 : 400), left: 16, right: 16, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto' }
                : { bottom: 16, top: 'auto', maxHeight: 'min(70vh, 420px)' }
          }
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 shadow-xl p-4 w-full overflow-y-auto"
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            <div className="flex items-start gap-2 mb-2">
              <span className="text-2xl shrink-0" aria-hidden>💡</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-stone-900 dark:text-stone-100">{title}</h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">{description}</p>
              </div>
            </div>
            {tips.length > 0 && (
              <ul className="list-none space-y-1 mb-4 text-sm text-stone-600 dark:text-stone-400">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-teal-500 shrink-0">✅</span>
                    {tip}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={handleDone}
                className="min-h-[44px] rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 text-sm font-medium touch-manipulation"
              >
                {t.doneNext}
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="min-h-[44px] rounded-lg border border-stone-300 dark:border-stone-600 px-4 py-2.5 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 touch-manipulation"
              >
                {t.skip}
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
