"use client";

import { useEffect, useState } from "react";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getStaticPage, getContactMessages } from "@/lib/supabase-db";
import type { StaticPageDoc, ContactMessage } from "@/lib/firestore-db";
import { StaticPageRenderer } from "@/components/StaticPageRenderer";
import { ContactForm } from "@/components/ContactForm";
import { LoadingScreen } from "@/components/LoadingScreen";
import { StaticPageHeader } from "@/components/StaticPageHeader";
import { SiteFooter } from "@/components/SiteFooter";

const SENT_IDS_KEY = "archfolio_sent_msg_ids";

function getSentIds(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(SENT_IDS_KEY) || "[]"); } catch { return []; }
}

function formatDate(iso: string | null, locale: "ar" | "en"): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}

// ——— قسم الرسائل المرسلة والردود ———
function MySentMessages({ locale }: { locale: "ar" | "en" }) {
  const isAr = locale === "ar";
  const [myMessages, setMyMessages] = useState<ContactMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const sentIds = getSentIds();
    if (sentIds.length === 0) { setLoaded(true); return; }
    getContactMessages()
      .then((all) => {
        setMyMessages(all.filter((m) => sentIds.includes(m.id)));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded || myMessages.length === 0) return null;

  const repliedCount = myMessages.filter((m) => m.adminReply?.text).length;

  return (
    <>
      <div className="border-t border-black/10 dark:border-white/10" />
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold mb-1">
            {isAr ? "رسائلي السابقة" : "My Previous Messages"}
          </h2>
          {repliedCount > 0 && (
            <p className="text-sm text-teal-600 dark:text-teal-400">
              {isAr
                ? `لديك ${repliedCount} رد${repliedCount > 1 ? " جديد" : ""} على رسائلك`
                : `You have ${repliedCount} repl${repliedCount > 1 ? "ies" : "y"} on your messages`}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {myMessages.map((msg) => (
            <div
              key={msg.id}
              className={`border rounded-xl overflow-hidden ${
                msg.adminReply?.text
                  ? "border-teal-300 dark:border-teal-700"
                  : "border-black/10 dark:border-white/10"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(openId === msg.id ? null : msg.id)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-start hover:bg-black/3 dark:hover:bg-white/3 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium truncate">
                      {msg.message.slice(0, 60)}{msg.message.length > 60 ? "..." : ""}
                    </span>
                    {msg.adminReply?.text && (
                      <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-medium">
                        {isAr ? "تم الرد ✓" : "Replied ✓"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(msg.createdAt, locale)}</p>
                </div>
                <svg
                  xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  className={`shrink-0 text-gray-400 transition-transform duration-200 ${openId === msg.id ? "rotate-180" : ""}`}
                  aria-hidden
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {openId === msg.id && (
                <div className="px-4 pb-4 pt-2 border-t border-black/5 dark:border-white/5 space-y-3">
                  {/* رسالة المستخدم */}
                  <div>
                    <span className="text-xs text-gray-400 block mb-1">
                      {isAr ? "رسالتك" : "Your message"}
                    </span>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap bg-black/3 dark:bg-white/3 rounded-xl px-4 py-3">
                      {msg.message}
                    </p>
                  </div>

                  {/* رد الأدمن */}
                  {msg.adminReply?.text ? (
                    <div>
                      <span className="text-xs text-teal-600 dark:text-teal-400 block mb-1 font-medium">
                        {isAr ? "رد Archfolio" : "Archfolio Reply"}
                      </span>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 rounded-xl px-4 py-3">
                        {msg.adminReply.text}
                      </p>
                      {msg.adminReply.sentAt && (
                        <p className="text-xs text-gray-400 mt-1.5">
                          {formatDate(msg.adminReply.sentAt, locale)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      {isAr ? "لم يتم الرد بعد..." : "No reply yet..."}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// ——— الصفحة الرئيسية ———
export default function ContactPage() {
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [page, setPage] = useState<StaticPageDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStaticPage("contact")
      .then(setPage)
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, []);

  const dir = locale === "ar" ? "rtl" : "ltr";
  const isAr = locale === "ar";
  const title = page ? (isAr ? page.titleAr : page.titleEn) || t.contactUs : t.contactUs;

  return (
    <div className="min-h-screen flex flex-col bg-background" dir={dir}>
      <StaticPageHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        {loading ? (
          <LoadingScreen message={t.loading} />
        ) : (
          <div className="space-y-10">
            <h1 className="text-3xl font-bold">{title}</h1>

            {/* المحتوى الثابت من الأدمن */}
            {page && page.blocks?.length > 0 && (
              <StaticPageRenderer blocks={page.blocks} locale={locale} />
            )}

            {/* فاصل */}
            <div className="border-t border-black/10 dark:border-white/10" />

            {/* نموذج التواصل السريع */}
            <section>
              <h2 className="text-xl font-bold mb-2">
                {isAr ? "نموذج التواصل السريع" : "Quick Contact Form"}
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                {isAr
                  ? "يمكنك مراسلتنا مباشرة من هنا، وسيقوم القسم المختص بالرد عليك."
                  : "Fill in the form below and we'll get back to you as soon as possible."}
              </p>
              <ContactForm locale={locale} />
            </section>

            {/* رسائلي السابقة والردود */}
            <MySentMessages locale={locale} />
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
