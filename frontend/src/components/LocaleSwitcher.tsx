'use client';

import { useLocaleStore } from '@/stores/locale-store';

export function LocaleSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale } = useLocaleStore();
  return (
    <div
      className={`flex shrink-0 rounded-lg border border-black/15 dark:border-white/15 overflow-hidden ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLocale('ar')}
        aria-pressed={locale === 'ar'}
        className={`min-h-[44px] min-w-[44px] sm:min-w-0 sm:px-3 inline-flex items-center justify-center py-2 px-2 sm:py-1.5 sm:px-3 text-sm font-medium touch-manipulation ${locale === 'ar' ? 'bg-black dark:bg-white text-white dark:text-black' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
      >
        <span className="sm:hidden" aria-hidden>ع</span>
        <span className="hidden sm:inline">عربي</span>
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`min-h-[44px] min-w-[44px] sm:min-w-0 sm:px-3 inline-flex items-center justify-center py-2 px-2 sm:py-1.5 sm:px-3 text-sm font-medium touch-manipulation ${locale === 'en' ? 'bg-black dark:bg-white text-white dark:text-black' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
      >
        <span className="sm:hidden" aria-hidden>Eng</span>
        <span className="hidden sm:inline">English</span>
      </button>
    </div>
  );
}
