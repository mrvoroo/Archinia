"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { signOut } from "@/lib/supabase-auth";
import { useEffect, useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { PageFadeIn } from "@/components/PageFadeIn";
import { Logo } from "@/components/Logo";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { SiteFooter } from "@/components/SiteFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, authReady, logout } = useAuthStore();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!authReady) return;
    if (user) return;
    router.replace("/login");
  }, [authReady, user, router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
    } catch {}
    logout();
    if (typeof window !== "undefined") window.localStorage.removeItem("accessToken");
    router.push("/");
  }

  if (!authReady || loggingOut) {
    return (
      <div className="min-h-screen">
        <LoadingScreen message={t.loading} />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-black/10 dark:border-white/10 bg-background">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 min-h-[52px] sm:min-h-0">
          <nav className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 order-2 sm:order-1 min-h-[44px] sm:min-h-0">
            <Link href="/dashboard" className="text-sm hover:underline min-h-[44px] inline-flex items-center px-2 touch-manipulation">{t.myProjects}</Link>
            <Link href="/dashboard/profile" className="text-sm hover:underline min-h-[44px] inline-flex items-center px-2 touch-manipulation">{t.myProfile}</Link>
            {user?.username ? (
              <a
                href={`/p/${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm hover:underline min-h-[44px] inline-flex items-center px-2 touch-manipulation"
              >
                {t.viewPortfolio}
              </a>
            ) : (
              <Link href="/dashboard/profile" className="text-sm hover:underline min-h-[44px] inline-flex items-center px-2 touch-manipulation">
                {locale === "ar" ? "حدد اسم المستخدم للبورتفوليو" : "Set username for portfolio"}
              </Link>
            )}
          </nav>
          <div className="flex-1 flex justify-center min-h-[44px] items-center order-1 sm:order-2 shrink-0">
            <Logo href="/dashboard" size="md" />
          </div>
          <div className="flex items-center justify-center sm:justify-end gap-2 order-3 min-h-[44px] sm:min-h-0">
            <LocaleSwitcher />
            <button
              type="button"
              onClick={handleLogout}
              aria-label={t.logout}
              title={t.logout}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-black/15 dark:border-white/15 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors touch-manipulation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 bg-background">
        <PageFadeIn>{children}</PageFadeIn>
      </main>
      <SiteFooter />
    </div>
  );
}
