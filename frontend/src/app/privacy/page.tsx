"use client";

import { useEffect, useState } from "react";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getStaticPage } from "@/lib/supabase-db";
import type { StaticPageDoc } from "@/lib/firestore-db";
import { StaticPageRenderer } from "@/components/StaticPageRenderer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { StaticPageHeader } from "@/components/StaticPageHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function PrivacyPage() {
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [page, setPage] = useState<StaticPageDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStaticPage("privacy")
      .then(setPage)
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, []);

  const dir = locale === "ar" ? "rtl" : "ltr";
  const title = page ? (locale === "ar" ? page.titleAr : page.titleEn) || t.privacyPolicy : t.privacyPolicy;

  return (
    <div className="min-h-screen flex flex-col bg-background" dir={dir}>
      <StaticPageHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        {loading ? (
          <LoadingScreen message={t.loading} />
        ) : (
          <>
            <h1 className="text-3xl font-bold mb-8">{title}</h1>
            {page ? (
              <StaticPageRenderer blocks={page.blocks} locale={locale} />
            ) : (
              <div className="py-16 text-center text-gray-500">
                {t.pageNotConfigured}
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
