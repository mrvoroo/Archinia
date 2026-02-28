'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { trainingTranslations } from '@/lib/training/training.translations';

type Locale = 'ar' | 'en';

interface TrainingCompleteModalProps {
  locale: Locale;
  open: boolean;
  onClose: () => void;
  portfolioUrl: string;
}

export function TrainingCompleteModal({ locale, open, onClose, portfolioUrl }: TrainingCompleteModalProps) {
  const t = trainingTranslations[locale];

  useEffect(() => {
    if (!open) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 shadow-2xl p-6 max-w-md w-full text-center"
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-4xl mb-3" aria-hidden>🎉</div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">
              {t.congratsTitle}
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-sm mb-6">
              {t.congratsMessage}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 font-medium"
              >
                {t.sharePortfolio}
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 dark:border-stone-600 px-5 py-2.5 font-medium hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                {t.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
}
