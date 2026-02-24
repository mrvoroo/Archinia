"use client";

import { useEffect, useState } from "react";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getFaqPage } from "@/lib/supabase-db";
import type { FaqPageDoc, FaqItem } from "@/lib/firestore-db";
import { StaticPageRenderer } from "@/components/StaticPageRenderer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { StaticPageHeader } from "@/components/StaticPageHeader";
import { SiteFooter } from "@/components/SiteFooter";

function FaqAccordionItem({
  item,
  locale,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  locale: "ar" | "en";
  isOpen: boolean;
  onToggle: () => void;
}) {
  const question = locale === "ar" ? item.questionAr : item.questionEn;

  return (
    <div className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-medium text-base transition-colors
          ${isOpen ? "bg-black/5 dark:bg-white/5" : "bg-background hover:bg-black/3 dark:hover:bg-white/3"}`}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <span className="flex-1 text-start">{question || "..."}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          aria-hidden
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <div
          className="px-5 pt-2 pb-5 bg-background"
          dir={locale === "ar" ? "rtl" : "ltr"}
        >
          {item.blocks && item.blocks.length > 0 ? (
            <StaticPageRenderer blocks={item.blocks} locale={locale} />
          ) : (
            <p className="text-gray-500 text-sm">—</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function FaqPage() {
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [faq, setFaq] = useState<FaqPageDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    getFaqPage()
      .then((data) => {
        setFaq(data);
        if (data?.items?.length) setOpenId(data.items[0].id);
      })
      .catch(() => setFaq(null))
      .finally(() => setLoading(false));
  }, []);

  const dir = locale === "ar" ? "rtl" : "ltr";
  const title = faq ? (locale === "ar" ? faq.titleAr : faq.titleEn) || t.faq : t.faq;

  return (
    <div className="min-h-screen flex flex-col bg-background" dir={dir}>
      <StaticPageHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        {loading ? (
          <LoadingScreen message={t.loading} />
        ) : (
          <>
            <h1 className="text-3xl font-bold mb-8">{title}</h1>
            {faq && faq.items && faq.items.length > 0 ? (
              <div className="space-y-3">
                {faq.items.map((item) => (
                  <FaqAccordionItem
                    key={item.id}
                    item={item}
                    locale={locale}
                    isOpen={openId === item.id}
                    onToggle={() =>
                      setOpenId(openId === item.id ? null : item.id)
                    }
                  />
                ))}
              </div>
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
