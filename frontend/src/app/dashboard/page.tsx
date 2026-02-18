"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getProjectsList } from "@/lib/data-service";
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
  }, [user?.id, pathname, fetchProjects]);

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
      <p className="text-gray-500 dark:text-gray-400 mb-2">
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
