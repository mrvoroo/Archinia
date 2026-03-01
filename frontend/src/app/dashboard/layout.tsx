"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { signOut } from "@/lib/supabase-auth";
import { useEffect, useState, useCallback } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { PageFadeIn } from "@/components/PageFadeIn";
import { Logo } from "@/components/Logo";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { SiteFooter } from "@/components/SiteFooter";
import { QuickMessageModal } from "@/components/QuickMessageModal";
import { subscribeContactMessagesByIds, subscribeContactMessages } from "@/lib/supabase-db";
import { isAdminUser } from "@/lib/supabase-auth";
import { useTraining } from "@/lib/training/useTraining";
import { TrainingWidget, TrainingSpotlight, TrainingCompleteModal, TrainingMobileBar } from "@/components/training";
import { trainingTranslations } from "@/lib/training/training.translations";

const SENT_IDS_KEY = "archfolio_sent_msg_ids";

function getSentIds(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(SENT_IDS_KEY) || "[]"); } catch { return []; }
}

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
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [unreadReplies, setUnreadReplies] = useState(0);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const pathname = usePathname();
  const training = useTraining(user?.id ?? null, pathname);
  const trainingT = trainingTranslations[locale as "ar" | "en"];

  const checkUnread = useCallback(() => {
    if (!user) return () => {};
    // Admin: listen to all messages, count unread (not isRead) + user replies not seen
    if (isAdminUser(user)) {
      return subscribeContactMessages((msgs) => {
        // Count unread messages (new from users) + messages with new user replies
        const unread = msgs.filter((m) => !m.isRead || m.hasUnreadUserReply).length;
        setUnreadReplies(unread);
      });
    }
    // Regular user: listen only to their sent messages
    const sentIds = getSentIds();
    if (sentIds.length === 0) return () => {};
    return subscribeContactMessagesByIds(sentIds, (msgs) => {
      const unread = msgs.filter((m) => m.hasUnreadAdminReply).length;
      setUnreadReplies(unread);
    });
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!authReady) return;
    if (user) return;
    router.replace("/login");
  }, [authReady, user, router]);

  useEffect(() => {
    if (!user) return;
    const unsub = checkUnread();
    return () => { if (typeof unsub === "function") unsub(); };
  }, [user, checkUnread]);

  useEffect(() => {
    if (training.completedCount === 11 && !training.loading) {
      setShowCompleteModal(true);
    }
  }, [training.completedCount, training.loading]);

  async function handleLogout() {
    setLoggingOut(true);
    try { await signOut(); } catch {}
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

  const isAr = locale === "ar";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-black/10 dark:border-white/10 bg-background">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 min-h-[52px] sm:min-h-0">
          {/* Left nav */}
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
                {isAr ? "حدد اسم المستخدم للبورتفوليو" : "Set username for portfolio"}
              </Link>
            )}
          </nav>

          {/* Center logo */}
          <div className="flex-1 flex justify-center min-h-[44px] items-center order-1 sm:order-2 shrink-0">
            <Logo href="/dashboard" size="md" />
          </div>

          {/* Right actions */}
          <div className="flex items-center justify-center sm:justify-end gap-2 order-3 min-h-[44px] sm:min-h-0">
            <LocaleSwitcher />

            {/* Quick message button */}
            <button
              type="button"
              onClick={() => setShowMsgModal(true)}
              aria-label={isAr ? "إرسال رسالة" : "Send message"}
              title={isAr ? "إرسال رسالة" : "Send message"}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 transition-colors touch-manipulation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>

            {/* Messages inbox button with badge */}
            <Link
              href={isAdminUser(user) ? "/dashboard/admin/messages" : "/dashboard/messages"}
              aria-label={isAr ? "رسائلي" : "My messages"}
              title={isAr ? (isAdminUser(user) ? "رسائل التواصل" : "رسائلي") : (isAdminUser(user) ? "Contact Messages" : "My messages")}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 transition-colors touch-manipulation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              {unreadReplies > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] flex items-center justify-center bg-teal-500 text-white text-[10px] font-bold rounded-full px-1 leading-none">
                  {unreadReplies}
                </span>
              )}
            </Link>

            {/* Logout */}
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

      <div className="flex-1 flex max-w-6xl w-full mx-auto px-4 py-8 pb-24 lg:pb-8 bg-background gap-8">
        <main className="flex-1 min-w-0">
          <PageFadeIn>{children}</PageFadeIn>
        </main>
        {/* Training sidebar — desktop only */}
        {user && !isAdminUser(user) && (
          <aside className="w-64 shrink-0 hidden lg:block">
            {training.isDismissed ? (
              <button
                type="button"
                onClick={() => training.setDismissed(false)}
                className="text-sm text-teal-600 dark:text-teal-400 hover:underline"
              >
                {trainingT.showAgain}
              </button>
            ) : (
              <div className="sticky top-4">
                <TrainingWidget locale={locale as "ar" | "en"} training={training} />
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Training mobile bar + bottom sheet */}
      {user && !isAdminUser(user) && (
        <TrainingMobileBar locale={locale as "ar" | "en"} training={training} />
      )}

      {/* Footer: extra bottom margin on mobile when Training bar is shown so "Designed by MrVoroo" stays visible and clickable above the bar */}
      <SiteFooter className={user && !isAdminUser(user) ? "mb-16 lg:mb-0" : ""} />

      {/* Training spotlight (when a task is active) */}
      {training.activeTaskId && (
        <TrainingSpotlight
          locale={locale as "ar" | "en"}
          taskId={training.activeTaskId}
          training={training}
        />
      )}

      {/* Training complete celebration modal */}
      <TrainingCompleteModal
        locale={locale as "ar" | "en"}
        open={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        portfolioUrl={user?.username ? `${typeof window !== "undefined" ? window.location.origin : ""}/p/${user.username}` : "/dashboard"}
      />

      {/* Quick message modal */}
      {showMsgModal && (
        <QuickMessageModal
          locale={locale}
          onClose={() => setShowMsgModal(false)}
        />
      )}
    </div>
  );
}
