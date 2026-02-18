"use client";

import Link from "next/link";
import { useTranslations } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-black/10 dark:border-white/10 bg-background">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-4">
          <div className="hidden sm:block" />
          <div className="flex justify-center order-first sm:order-none">
            <Logo size="lg" />
          </div>
          <nav className="flex items-center justify-center sm:justify-end gap-3 w-full sm:w-auto flex-wrap">
            <LocaleSwitcher />
            <Link href="/login" className="inline-flex items-center justify-center rounded-lg border border-black/20 dark:border-white/20 px-5 py-3 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 min-h-[44px] min-w-[100px] touch-manipulation">
              {t.login}
            </Link>
            <Link href="/register" className="inline-flex items-center justify-center rounded-lg bg-black dark:bg-white text-white dark:text-black px-6 py-3 text-sm font-medium hover:opacity-90 min-h-[44px] min-w-[120px] touch-manipulation">
              {t.register}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4 max-w-2xl">
          {t.tagline}
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-10 max-w-xl">
          {t.taglineDescription}
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/register"
            className="min-h-[48px] rounded-xl bg-black dark:bg-white text-white dark:text-black px-8 py-3 font-medium hover:opacity-90 transition touch-manipulation inline-flex items-center"
          >
            {t.getStarted}
          </Link>
          <Link
            href="/p/demo"
            className="min-h-[48px] rounded-xl border border-black/20 dark:border-white/20 px-8 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/5 transition touch-manipulation inline-flex items-center"
          >
            {t.viewSample}
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
