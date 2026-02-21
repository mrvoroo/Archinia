"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getPublicPortfolioData, type PublicPortfolioData } from "@/lib/data-service";
import { DEMO_PORTFOLIO_DATA } from "@/lib/demo-portfolio-data";
import { getDemoPortfolio } from "@/lib/supabase-db";
import { PortfolioTemplateMinimal } from "@/components/portfolio/PortfolioTemplateMinimal";
import { PortfolioTemplateClassic } from "@/components/portfolio/PortfolioTemplateClassic";
import { Logo } from "@/components/Logo";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { PROJECT_TYPE_LABELS } from "@/lib/constants";
import { LoadingScreen } from "@/components/LoadingScreen";

export default function PortfolioPage() {
  const params = useParams();
  const username = params.username as string;
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [data, setData] = useState<PublicPortfolioData | null>(null);
  const [error, setError] = useState(false);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState<Set<string>>(new Set());
  const [selectedSoftware, setSelectedSoftware] = useState<Set<string>>(new Set());
  const [showSoftwareFilter, setShowSoftwareFilter] = useState(false);

  useEffect(() => {
    if (username === "demo") {
      getDemoPortfolio()
        .then((firestoreData) => {
          if (firestoreData) {
            // Static order is canonical; Firestore data overrides individual project fields.
            // Firestore-only projects (not in static) are appended at the end.
            const staticProjects = DEMO_PORTFOLIO_DATA.projects as unknown as PublicPortfolioData["projects"];
            const firestoreProjects: PublicPortfolioData["projects"] = Array.isArray(firestoreData.projects) ? firestoreData.projects : [];
            const firestoreMap = new Map(firestoreProjects.map((p) => [p.id, p]));
            const staticIds = new Set(staticProjects.map((p) => p.id));
            const merged = [
              // Static projects in their defined order, with Firestore data taking priority if exists
              ...staticProjects.map((p) => firestoreMap.get(p.id) ?? p),
              // Firestore-only projects (admin added, not in static) appended at end
              ...firestoreProjects.filter((p) => !staticIds.has(p.id)),
            ];
            setData({ ...firestoreData, projects: merged });
          } else {
            setData(DEMO_PORTFOLIO_DATA as unknown as PublicPortfolioData);
          }
          setError(false);
        })
        .catch(() => {
          setData(DEMO_PORTFOLIO_DATA as unknown as PublicPortfolioData);
          setError(false);
        });
      return;
    }
    setError(false);
    getPublicPortfolioData(username)
      .then((res) => {
        if (res && "error" in res) {
          setError(true);
          setData(null);
        } else {
          setError(false);
          const normalized = res ? { ...res, projects: Array.isArray(res.projects) ? res.projects : [] } : null;
          setData(normalized);
        }
      })
      .catch(() => {
        setError(true);
        setData(null);
      });
  }, [username]);

  const projectTypeFilters = useMemo(() => {
    if (!data?.projects?.length) return [];
    const map = new Map<string, string>();
    data.projects.forEach((p: PublicPortfolioData["projects"][number]) => {
      if (!p.projectType) return;
      const key = p.projectType === "other" && p.projectTypeOther
        ? `other:${p.projectTypeOther}`
        : p.projectType;
      const label = p.projectType === "other" && p.projectTypeOther
        ? p.projectTypeOther
        : (locale === "ar" ? PROJECT_TYPE_LABELS[p.projectType as keyof typeof PROJECT_TYPE_LABELS]?.ar : PROJECT_TYPE_LABELS[p.projectType as keyof typeof PROJECT_TYPE_LABELS]?.en) ?? p.projectType;
      map.set(key, label);
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [data?.projects, locale]);

  const allSoftware = useMemo(() => {
    if (!data?.projects?.length) return [];
    const set = new Set<string>();
    data.projects.forEach((p: PublicPortfolioData["projects"][number]) => {
      (p.softwareUsed || []).forEach((s: string) => set.add(s));
    });
    return Array.from(set).sort();
  }, [data?.projects]);

  const toggleProjectType = (type: string) => {
    setSelectedProjectTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  const toggleSoftware = (sw: string) => {
    setSelectedSoftware((prev) => {
      const next = new Set(prev);
      if (next.has(sw)) next.delete(sw);
      else next.add(sw);
      return next;
    });
  };

  const filteredData = useMemo(() => {
    if (!data) return null;
    let list = data.projects;
    if (selectedProjectTypes.size > 0) {
      list = list.filter((p: PublicPortfolioData["projects"][number]) => {
        if (!p.projectType) return false;
        const key = p.projectType === "other" && p.projectTypeOther ? `other:${p.projectTypeOther}` : p.projectType;
        return selectedProjectTypes.has(key);
      });
    }
    if (selectedSoftware.size > 0) {
      list = list.filter((p: PublicPortfolioData["projects"][number]) => {
        const used = new Set(p.softwareUsed || []);
        return Array.from(selectedSoftware).some((sw) => used.has(sw));
      });
    }
    return { ...data, projects: list };
  }, [data, selectedProjectTypes, selectedSoftware]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="sticky top-0 z-10 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur px-4 py-3 flex items-center justify-between gap-4 min-h-[52px]">
          <div className="flex-1 min-w-0" aria-hidden />
          <Logo href="/" size="lg" className="shrink-0" />
          <div className="flex-1 flex justify-end min-w-0">
            <LocaleSwitcher />
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 mb-6" aria-hidden>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">
            {t.portfolioNotFound}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            {locale === "ar"
              ? "الرابط غير صحيح أو البورتفوليو غير متاح. تحقق من الرابط أو عد للرئيسية."
              : "The link may be wrong or the portfolio is not available. Check the URL or go back home."}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            {locale === "ar"
              ? "إذا جهّزت البروفايل والمشاريع: احفظ «اسم المستخدم» في الملف الشخصي، ثم افتح /p/اسمك. وتأكد من تفعيل «منشور» لكل مشروع تريده في البورتفوليو."
              : "If you set up profile and projects: save your username in Profile, then open /p/yourname. Make sure each project you want visible is marked as Published."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/"
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-medium hover:opacity-90 transition touch-manipulation"
            >
              {locale === "ar" ? "الرئيسية" : "Home"}
            </a>
            <button
              type="button"
              onClick={() => {
                setError(false);
                setData(null);
                getPublicPortfolioData(username).then((res) => {
                  if (res && "error" in res) setError(true);
                  else setData(res && !("error" in res) ? { ...res, projects: Array.isArray(res.projects) ? res.projects : [] } : null);
                }).catch(() => setError(true));
              }}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-gray-300 dark:border-gray-600 px-6 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/5 transition touch-manipulation"
            >
              {locale === "ar" ? "حاول مرة أخرى" : "Try again"}
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="min-h-screen">
        <LoadingScreen message={t.loading} />
      </div>
    );
  }

  const isEmpty = username !== "demo" && (!data.projects || data.projects.length === 0);
  if (isEmpty) {
    const emptyTitleAr = "بورتفوليوك ما زال فارغاً";
    const emptyTitleEn = "Your portfolio is still empty";
    const emptyMsgAr =
      "أضف بياناتك ومشاريعك أولاً ليعرض بورتفوليوك هنا بشكل احترافي. املأ تفاصيل حسابك وأضف مشاريعك مع الصور والفيديوهات، ثم عد إلى هذه الصفحة ليرى العملاء والشركات أعمالك بشكل يليق بمهندس معماري محترف.";
    const emptyMsgEn =
      "Add your data and projects first so your portfolio appears here professionally. Fill in your profile and add your projects with images and videos, then come back to this page so clients and companies can see your work the way a professional architect deserves.";
    const ctaProfileAr = "إكمال الملف الشخصي";
    const ctaProfileEn = "Complete profile";
    const ctaProjectAr = "إضافة أول مشروع";
    const ctaProjectEn = "Add first project";
    const goDashboardAr = "لوحة التحكم";
    const goDashboardEn = "Dashboard";

    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-950">
        <div className="sticky top-0 z-10 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur px-4 py-3 flex items-center justify-between gap-4 min-h-[52px]">
          <div className="flex-1 min-w-0" aria-hidden />
          <Logo href="/" size="lg" className="shrink-0" />
          <div className="flex-1 flex justify-end min-w-0">
            <LocaleSwitcher />
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6" aria-hidden>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v18M3 12h18" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-3">
            {locale === "ar" ? emptyTitleAr : emptyTitleEn}
          </h1>
          <p className="text-base text-neutral-600 dark:text-neutral-400 leading-relaxed mb-8">
            {locale === "ar" ? emptyMsgAr : emptyMsgEn}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/dashboard/profile"
              className="min-h-[48px] inline-flex items-center justify-center rounded-xl bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-medium hover:opacity-90 transition touch-manipulation"
            >
              {locale === "ar" ? ctaProfileAr : ctaProfileEn}
            </a>
            <a
              href="/dashboard/projects/new"
              className="min-h-[48px] inline-flex items-center justify-center rounded-xl border-2 border-neutral-300 dark:border-neutral-600 text-neutral-800 dark:text-neutral-200 px-6 py-3 font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition touch-manipulation"
            >
              {locale === "ar" ? ctaProjectAr : ctaProjectEn}
            </a>
          </div>
          <a href="/dashboard" className="inline-block mt-6 text-sm text-neutral-500 hover:underline">
            {locale === "ar" ? goDashboardAr : goDashboardEn}
          </a>
        </div>
        </div>
      </div>
    );
  }

  const template = data.profile?.templateId === "classic" ? "classic" : "minimal";
  const showFilter = projectTypeFilters.length > 0 || allSoftware.length > 0;

  return (
    <>
      <div className="sticky top-0 z-40 bg-white/95 dark:bg-neutral-950/95 backdrop-blur border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-5xl mx-auto px-4 py-3 relative">
          <div className="flex items-center justify-between gap-2 sm:gap-4 py-2 min-h-[52px]">
            <div className="flex-1 min-w-0 max-w-[80px] sm:max-w-none" aria-hidden />
            <Logo href="/" size="lg" className="shrink-0 text-2xl sm:text-3xl md:text-4xl" />
            <div className="flex-1 flex justify-end min-w-0 max-w-[120px] sm:max-w-none">
              <LocaleSwitcher />
            </div>
          </div>
          {showFilter && (
          <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex flex-wrap gap-2 items-center justify-center">
              {projectTypeFilters.map(([key, label]) => {
                const isSelected = selectedProjectTypes.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleProjectType(key)}
                    className={`min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium transition-colors touch-manipulation ${
                      isSelected
                        ? "bg-black dark:bg-white text-white dark:text-black"
                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {allSoftware.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center justify-center">
                <button
                  type="button"
                  onClick={() => setShowSoftwareFilter((v) => !v)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors shadow-sm touch-manipulation"
                >
                  {locale === "ar" ? "فلتر البرامج" : "Software filter"}
                  {selectedSoftware.size > 0 && <span className="text-xs opacity-80">({selectedSoftware.size})</span>}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${showSoftwareFilter ? "rotate-180" : ""}`}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {showSoftwareFilter && (
                  <div className="w-full flex flex-wrap gap-2 justify-center pt-3 mt-1 border-t border-neutral-100 dark:border-neutral-800">
                    {allSoftware.map((sw) => {
                      const isSelected = selectedSoftware.has(sw);
                      return (
                        <button
                          key={sw}
                          type="button"
                          onClick={() => toggleSoftware(sw)}
                          className={`min-h-[40px] px-3 py-2 rounded-full text-xs font-medium transition-colors touch-manipulation ${
                            isSelected
                              ? "bg-neutral-800 dark:bg-neutral-200 text-white dark:text-black"
                              : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                          }`}
                        >
                          {sw}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          )}
        </div>
      </div>
      {template === "classic" ? (
        <PortfolioTemplateClassic data={filteredData ?? data} />
      ) : (
        <PortfolioTemplateMinimal data={filteredData ?? data} />
      )}
    </>
  );
}
