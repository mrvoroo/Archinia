"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getProjectsList, reorderProjectsData } from "@/lib/data-service";
import { isAdminUser } from "@/lib/supabase-auth";
import { getUsersList, getCompletedPortfolios, getContactMessages } from "@/lib/supabase-db";
import type { ProjectDoc } from "@/lib/supabase-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { PROJECT_TYPE_VALUES, PROJECT_TYPE_LABELS } from "@/lib/constants";

const CACHE_KEY = "dashboard_projects_cache";

function loadCachedProjects(userId: string): (ProjectDoc & { id: string })[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { userId: string; list: (ProjectDoc & { id: string })[] };
    if (parsed.userId !== userId) return [];
    return Array.isArray(parsed.list) ? parsed.list : [];
  } catch {
    return [];
  }
}

function saveCachedProjects(userId: string, list: (ProjectDoc & { id: string })[]) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ userId, list }));
  } catch {}
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const locale = useLocaleStore((s) => s.locale);
  const pathname = usePathname();
  const t = useTranslations(locale);
  const [projects, setProjects] = useState<(ProjectDoc & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [usersCount, setUsersCount] = useState<number | null>(null);
  const [portfoliosCount, setPortfoliosCount] = useState<number | null>(null);
  const [unreadMessages, setUnreadMessages] = useState<number | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchProjects = useCallback(() => {
    if (!user?.id) return;
    setListError(null);
    const cached = loadCachedProjects(user.id);
    if (cached.length > 0) {
      setProjects(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    const maxWait = 4000;
    const timeoutId = setTimeout(() => setLoading(false), maxWait);
    getProjectsList(user.id)
      .then((list) => {
        setProjects(list);
        setListError(null);
        saveCachedProjects(user.id, list);
      })
      .catch(() => {
        setListError(locale === "ar" ? "فشل تحميل القائمة. اضغط «تحديث» للمحاولة مرة أخرى." : "Failed to load list. Click «Refresh» to try again.");
      })
      .finally(() => {
        clearTimeout(timeoutId);
        setLoading(false);
      });
  }, [user?.id, locale]);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    const cached = loadCachedProjects(user.id);
    if (cached.length > 0) setProjects(cached);
    fetchProjects();
    
    // Load admin stats
    if (isAdminUser(user)) {
      setLoadingStats(true);
      Promise.all([getUsersList(), getCompletedPortfolios(), getContactMessages()])
        .then(([users, portfolios, msgs]) => {
          setUsersCount(users.length);
          setPortfoliosCount(portfolios.length);
          setUnreadMessages(msgs.filter((m) => !m.isRead).length);
        })
        .catch(() => {
          setUsersCount(null);
          setPortfoliosCount(null);
          setUnreadMessages(null);
        })
        .finally(() => setLoadingStats(false));
    }
  }, [user, pathname, fetchProjects]);

  useEffect(() => {
    if (!user?.id) return;
    const onFocus = () => {
      if (pathname === "/dashboard") fetchProjects();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && pathname === "/dashboard") fetchProjects();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user?.id, pathname, fetchProjects]);

  function refreshList() {
    fetchProjects();
  }

  async function handleMoveProject(index: number, direction: "up" | "down") {
    if (!user?.id || reordering) return;
    const newOrder = [...projects];
    const swap = direction === "up" ? index - 1 : index + 1;
    if (swap < 0 || swap >= newOrder.length) return;
    [newOrder[index], newOrder[swap]] = [newOrder[swap], newOrder[index]];
    setReordering(true);
    try {
      await reorderProjectsData(user.id, newOrder.map((p) => p.id));
      setProjects(newOrder);
      saveCachedProjects(user.id, newOrder);
    } finally {
      setReordering(false);
    }
  }

  const projectsByType = useMemo(() => {
    const map = new Map<string, { label: string; order: number; projects: typeof projects }>();
    const uncategorizedKey = "__uncategorized__";
    const uncategorizedLabel = locale === "ar" ? "بدون تصنيف" : "Uncategorized";
    map.set(uncategorizedKey, { label: uncategorizedLabel, order: 9999, projects: [] });

    PROJECT_TYPE_VALUES.forEach((key, index) => {
      const label = locale === "ar" ? PROJECT_TYPE_LABELS[key].ar : PROJECT_TYPE_LABELS[key].en;
      map.set(key, { label, order: index, projects: [] });
    });

    projects.forEach((p) => {
      const type = p.projectType;
      if (!type) {
        map.get(uncategorizedKey)!.projects.push(p);
        return;
      }
      const key = type === "other" && p.projectTypeOther ? `other:${p.projectTypeOther}` : type;
      const label = type === "other" && p.projectTypeOther
        ? p.projectTypeOther
        : (locale === "ar" ? PROJECT_TYPE_LABELS[type as keyof typeof PROJECT_TYPE_LABELS]?.ar : PROJECT_TYPE_LABELS[type as keyof typeof PROJECT_TYPE_LABELS]?.en) ?? type;
      const order = type === "other" ? PROJECT_TYPE_VALUES.length : PROJECT_TYPE_VALUES.indexOf(type as (typeof PROJECT_TYPE_VALUES)[number]);
      if (!map.has(key)) map.set(key, { label, order: order >= 0 ? order : 9998, projects: [] });
      map.get(key)!.projects.push(p);
    });

    return Array.from(map.entries())
      .filter(([, v]) => v.projects.length > 0)
      .sort((a, b) => a[1].order - b[1].order)
      .map(([key, v]) => ({ key, ...v }));
  }, [projects, locale]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">{t.myProjects}</h1>
      {isAdminUser(user) && (
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/dashboard/admin/users"
            className="block rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-4 hover:bg-blue-100 dark:hover:bg-blue-950/50 transition-colors"
          >
            <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">
              {locale === "ar" ? "عدد المستخدمين المسجلين" : "Registered Users"}
            </div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              {loadingStats ? "..." : usersCount ?? "-"}
            </div>
            <div className="text-xs text-blue-500 dark:text-blue-500 mt-1">
              {locale === "ar" ? "اضغط لعرض الإيميلات" : "Click to view emails"}
            </div>
          </Link>
          <Link
            href="/dashboard/admin/portfolios"
            className="block rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 p-4 hover:bg-green-100 dark:hover:bg-green-950/50 transition-colors"
          >
            <div className="text-sm text-green-600 dark:text-green-400 mb-1">
              {locale === "ar" ? "البورتفوليو المكتملة" : "Completed Portfolios"}
            </div>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">
              {loadingStats ? "..." : portfoliosCount ?? "-"}
            </div>
            <div className="text-xs text-green-500 dark:text-green-500 mt-1">
              {locale === "ar" ? "اضغط لعرض البورتفوليو" : "Click to view portfolios"}
            </div>
          </Link>
          <Link
            href="/dashboard/admin/messages"
            className="block rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors"
          >
            <div className="text-sm text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-2">
              {locale === "ar" ? "رسائل التواصل" : "Contact Messages"}
              {(unreadMessages ?? 0) > 0 && (
                <span className="bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5 font-bold leading-none">
                  {unreadMessages}
                </span>
              )}
            </div>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">
              {loadingStats ? "..." : unreadMessages === null ? "-" : unreadMessages > 0 ? `${unreadMessages} ${locale === "ar" ? "جديد" : "new"}` : locale === "ar" ? "لا يوجد جديد" : "All read"}
            </div>
            <div className="text-xs text-amber-500 dark:text-amber-500 mt-1">
              {locale === "ar" ? "اضغط لعرض الرسائل" : "Click to view messages"}
            </div>
          </Link>
        </div>
      )}
      <p className="text-gray-500 dark:text-gray-400 mb-2" data-training-id="task_share">
        {user?.username ? (
          locale === 'ar' ? (
            <>بورتفوليوك: <a href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer" className="underline">/p/{user.username}</a></>
          ) : (
            <>Your portfolio: <a href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer" className="underline">/p/{user.username}</a></>
          )
        ) : (
          t.portfolioUrlHint
        )}
      </p>
      <div className="flex gap-2 mb-6 flex-wrap">
      <Link
        href="/dashboard/projects/new"
        className="inline-flex items-center justify-center rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 text-sm font-medium hover:opacity-90 min-h-[40px]"
      >
        {t.addProject}
      </Link>
      <button type="button" onClick={refreshList} disabled={loading} className="inline-flex items-center justify-center rounded-lg border border-black/20 dark:border-white/20 px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 min-h-[40px]">
        {loading ? (locale === "ar" ? "جاري التحميل..." : "Loading...") : t.refresh}
      </button>
      {isAdminUser(user) && (
        <>
          <Link
            href="/dashboard/admin/demo"
            className="inline-flex items-center justify-center rounded-lg border border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-400 px-5 py-2.5 text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-950/30 min-h-[40px]"
          >
            {locale === "ar" ? "تعديل الديمو" : "Edit Demo"}
          </Link>
          <Link
            href="/dashboard/admin/pages"
            className="inline-flex items-center justify-center rounded-lg border border-teal-300 dark:border-teal-700 text-teal-600 dark:text-teal-400 px-5 py-2.5 text-sm font-medium hover:bg-teal-50 dark:hover:bg-teal-950/30 min-h-[40px]"
          >
            {locale === "ar" ? "الصفحات الثابتة" : "Static Pages"}
          </Link>
          <Link
            href="/dashboard/admin/messages"
            className="relative inline-flex items-center justify-center rounded-lg border border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 px-5 py-2.5 text-sm font-medium hover:bg-amber-50 dark:hover:bg-amber-950/30 min-h-[40px]"
          >
            {locale === "ar" ? "الرسائل" : "Messages"}
            {(unreadMessages ?? 0) > 0 && (
              <span className="absolute -top-1.5 -end-1.5 bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {unreadMessages}
              </span>
            )}
          </Link>
        </>
      )}
      </div>
      {listError && (
        <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          {listError}
        </div>
      )}
      {loading && projects.length === 0 ? (
        <LoadingScreen message={t.loading} />
      ) : projects.length === 0 ? (
        <p className="text-gray-500">{t.noProjects} {t.createFirst}</p>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {t.projectOrder}
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400 mb-3">{t.projectOrderHint}</p>
            <ul className="space-y-2">
              {projects.map((p, index) => (
                <li
                  key={p.id}
                  className="flex items-center gap-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-3"
                >
                  <span className="text-stone-500 dark:text-stone-400 w-6 text-sm">{index + 1}.</span>
                  <span className="flex-1 min-w-0 truncate font-medium">{p.titleEn || p.titleAr || t.untitled}</span>
                  {!p.isPublished && <span className="text-xs text-amber-600">{t.draft}</span>}
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={reordering || index === 0}
                      onClick={() => handleMoveProject(index, "up")}
                      className="p-2 rounded-lg border border-stone-200 dark:border-stone-600 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none"
                      title={t.moveUp}
                      aria-label={t.moveUp}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15" /></svg>
                    </button>
                    <button
                      type="button"
                      disabled={reordering || index === projects.length - 1}
                      onClick={() => handleMoveProject(index, "down")}
                      className="p-2 rounded-lg border border-stone-200 dark:border-stone-600 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none"
                      title={t.moveDown}
                      aria-label={t.moveDown}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                    </button>
                  </div>
                  <Link href={`/dashboard/projects/${p.id}`} className="text-sm underline shrink-0">{t.edit}</Link>
                </li>
              ))}
            </ul>
          </section>
          <h2 className="text-lg font-semibold text-stone-700 dark:text-stone-300">
            {locale === "ar" ? "المشاريع حسب نوع المشروع" : "Projects by type"}
          </h2>
          {projectsByType.map(({ key, label, projects: list }) => (
            <section key={key}>
              <h3 className="text-sm font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                {label} ({list.length})
              </h3>
              <ul className="space-y-3">
                {list.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/projects/${p.id}`}
                      className="flex items-center justify-between border border-black/10 dark:border-white/10 rounded-lg p-4 block hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <div>
                        <span className="font-medium">{p.titleEn || p.titleAr || t.untitled}</span>
                        {!p.isPublished && <span className="ml-2 text-xs text-amber-600">{t.draft}</span>}
                      </div>
                      <span className="text-sm underline">{t.edit}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
