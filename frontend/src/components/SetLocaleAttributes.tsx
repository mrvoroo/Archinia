'use client';

import { useEffect } from 'react';
import { useLocaleStore } from '@/stores/locale-store';

export function SetLocaleAttributes() {
  const locale = useLocaleStore((s) => s.locale);
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('lang', locale === 'ar' ? 'ar' : 'en');
  }, [locale]);
  return null;
}
