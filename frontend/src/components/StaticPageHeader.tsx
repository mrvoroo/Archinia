"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { Logo } from "@/components/Logo";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

export function StaticPageHeader() {
  const user = useAuthStore((s) => s.user);
  const locale = useLocaleStore((s) => s.locale);
  const isAr = locale === "ar";

  return (
    <header className="border-b border-black/10 dark:border-white/10 bg-background">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <Logo size="md" href={user ? "/dashboard" : "/"} />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-90 transition min-h-[40px]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              {isAr ? "لوحة التحكم" : "Dashboard"}
            </Link>
          ) : (
            <Link
              href="/"
              className="text-sm hover:underline text-gray-600 dark:text-gray-400"
            >
              {isAr ? "الرئيسية" : "Home"}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
