"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import {
  getStaticPage,
  saveStaticPage,
  getFaqPage,
  saveFaqPage,
} from "@/lib/supabase-db";
import type {
  StaticPageDoc,
  StaticPageBlock,
  FaqPageDoc,
  FaqItem,
} from "@/lib/firestore-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MessageBlock } from "@/components/MessageBlock";

// ————————————————————————
// Block editor sub-component
// ————————————————————————
function BlockEditor({
  blocks,
  onChange,
  locale,
}: {
  blocks: StaticPageBlock[];
  onChange: (blocks: StaticPageBlock[]) => void;
  locale: "ar" | "en";
}) {
  function update(index: number, value: Partial<StaticPageBlock>) {
    const next = [...blocks];
    next[index] = { ...next[index], ...value } as StaticPageBlock;
    onChange(next);
  }
  function remove(index: number) {
    onChange(blocks.filter((_, i) => i !== index));
  }
  function move(index: number, dir: -1 | 1) {
    const next = [...blocks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }
  function addBlock(type: StaticPageBlock["type"]) {
    let block: StaticPageBlock;
    if (type === "text") block = { type: "text", content: "" };
    else if (type === "heading") block = { type: "heading", content: "" };
    else if (type === "image") block = { type: "image", url: "", caption: "" };
    else block = { type: "link", label: "", url: "" };
    onChange([...blocks, block]);
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";
  const btnCls =
    "px-2 py-1 text-xs rounded border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5";

  return (
    <div className="space-y-3">
      {blocks.map((block, i) => (
        <div
          key={i}
          className="border border-black/10 dark:border-white/10 rounded-xl p-4 space-y-2 bg-black/2 dark:bg-white/2"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              {block.type}
            </span>
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} className={btnCls} title="Up">↑</button>
              <button type="button" onClick={() => move(i, 1)} className={btnCls} title="Down">↓</button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="px-2 py-1 text-xs rounded border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                ✕
              </button>
            </div>
          </div>

          {(block.type === "text" || block.type === "heading") && (
            block.type === "text" ? (
              <textarea
                rows={4}
                value={block.content}
                onChange={(e) => update(i, { content: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "أدخل النص..." : "Enter text..."}
              />
            ) : (
              <input
                type="text"
                value={block.content}
                onChange={(e) => update(i, { content: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "أدخل العنوان..." : "Enter heading..."}
              />
            )
          )}

          {block.type === "image" && (
            <>
              <input
                type="url"
                value={block.url}
                onChange={(e) => update(i, { url: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "رابط الصورة..." : "Image URL..."}
              />
              <input
                type="text"
                value={block.caption || ""}
                onChange={(e) => update(i, { caption: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "وصف الصورة (اختياري)..." : "Caption (optional)..."}
              />
              {block.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={block.url}
                  alt="preview"
                  className="max-h-32 rounded-lg object-contain border border-black/10 dark:border-white/10"
                />
              )}
            </>
          )}

          {block.type === "link" && (
            <>
              <input
                type="text"
                value={block.label}
                onChange={(e) => update(i, { label: e.target.value })}
                className={inputCls}
                placeholder={locale === "ar" ? "نص الرابط..." : "Link label..."}
              />
              <input
                type="url"
                value={block.url}
                onChange={(e) => update(i, { url: e.target.value })}
                className={inputCls}
                placeholder="https://..."
              />
            </>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2 pt-1">
        {(["heading", "text", "image", "link"] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => addBlock(type)}
            className="px-3 py-1.5 text-sm rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-1"
          >
            <span>+</span>
            <span>{type === "heading" ? (locale === "ar" ? "عنوان" : "Heading") : type === "text" ? (locale === "ar" ? "نص" : "Text") : type === "image" ? (locale === "ar" ? "صورة" : "Image") : (locale === "ar" ? "رابط" : "Link")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ————————————————————————
// Static page tab (about / privacy / contact)
// ————————————————————————
function StaticPageEditor({
  slug,
  locale,
  userId,
}: {
  slug: "about" | "privacy" | "contact";
  locale: "ar" | "en";
  userId: string;
}) {
  const t = useTranslations(locale);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [blocks, setBlocks] = useState<StaticPageBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    setLoading(true);
    getStaticPage(slug)
      .then((data) => {
        if (data) {
          setTitleAr(data.titleAr || "");
          setTitleEn(data.titleEn || "");
          setBlocks(data.blocks || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleSave() {
    setSaving(true);
    setMsg("");
    setMsgType(null);
    try {
      await saveStaticPage(slug, { titleAr, titleEn, blocks }, userId);
      setMsgType("success");
      setMsg(t.pageSaved);
    } catch {
      setMsgType("error");
      setMsg(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";

  if (loading) return <div className="py-8 text-center text-gray-400">{t.loading}</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleAr}</label>
          <input
            type="text"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className={inputCls}
            placeholder="سياسة الخصوصية"
            dir="rtl"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleEn}</label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className={inputCls}
            placeholder="Privacy Policy"
          />
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-3">
          {locale === "ar"
            ? "المحتوى (يُعرض بلغة الزائر)"
            : "Content (shown in visitor's language)"}
        </p>
        <BlockEditor blocks={blocks} onChange={setBlocks} locale={locale} />
      </div>

      {msg && msgType && (
        <MessageBlock type={msgType}>{msg}</MessageBlock>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="min-h-[44px] px-6 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90 disabled:opacity-50 transition"
      >
        {saving ? t.saving : t.save}
      </button>
    </div>
  );
}

// ————————————————————————
// FAQ page editor
// ————————————————————————
function FaqPageEditor({
  locale,
  userId,
}: {
  locale: "ar" | "en";
  userId: string;
}) {
  const t = useTranslations(locale);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getFaqPage()
      .then((data) => {
        if (data) {
          setTitleAr(data.titleAr || "");
          setTitleEn(data.titleEn || "");
          setItems(data.items || []);
          if (data.items?.length) setExpandedId(data.items[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function addQuestion() {
    const id = crypto.randomUUID ? crypto.randomUUID() : "q-" + Date.now();
    const newItem: FaqItem = { id, questionAr: "", questionEn: "", blocks: [] };
    setItems((prev) => [...prev, newItem]);
    setExpandedId(id);
  }

  function removeQuestion(id: string) {
    setItems((prev) => prev.filter((q) => q.id !== id));
  }

  function updateQuestion(id: string, patch: Partial<FaqItem>) {
    setItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  }

  function moveQuestion(id: string, dir: -1 | 1) {
    setItems((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    setMsg("");
    setMsgType(null);
    try {
      await saveFaqPage({ titleAr, titleEn, items }, userId);
      setMsgType("success");
      setMsg(t.pageSaved);
    } catch {
      setMsgType("error");
      setMsg(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20";

  if (loading) return <div className="py-8 text-center text-gray-400">{t.loading}</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleAr}</label>
          <input
            type="text"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className={inputCls}
            placeholder="الأسئلة الشائعة"
            dir="rtl"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.pageTitleEn}</label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className={inputCls}
            placeholder="FAQ"
          />
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
              className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-black/3 dark:bg-white/3 hover:bg-black/5 dark:hover:bg-white/5 transition text-left"
            >
              <span className="text-sm font-medium flex-1 truncate text-start">
                {(locale === "ar" ? item.questionAr : item.questionEn) ||
                  `${locale === "ar" ? "سؤال" : "Question"} ${idx + 1}`}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  onClick={(e) => { e.stopPropagation(); moveQuestion(item.id, -1); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && moveQuestion(item.id, -1)}
                >
                  ↑
                </span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  onClick={(e) => { e.stopPropagation(); moveQuestion(item.id, 1); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && moveQuestion(item.id, 1)}
                >
                  ↓
                </span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  onClick={(e) => { e.stopPropagation(); removeQuestion(item.id); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && removeQuestion(item.id)}
                >
                  ✕
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-200 ${expandedId === item.id ? "rotate-180" : ""}`}
                  aria-hidden
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </button>

            {expandedId === item.id && (
              <div className="p-4 space-y-3 bg-background">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-500">{t.questionAr}</label>
                    <input
                      type="text"
                      value={item.questionAr}
                      onChange={(e) =>
                        updateQuestion(item.id, { questionAr: e.target.value })
                      }
                      className={inputCls}
                      placeholder="كيف..."
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-gray-500">{t.questionEn}</label>
                    <input
                      type="text"
                      value={item.questionEn}
                      onChange={(e) =>
                        updateQuestion(item.id, { questionEn: e.target.value })
                      }
                      className={inputCls}
                      placeholder="How..."
                    />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">
                    {locale === "ar" ? "محتوى الإجابة (نصوص، صور، روابط)" : "Answer content (text, images, links)"}
                  </p>
                  <BlockEditor
                    blocks={item.blocks}
                    onChange={(blocks) => updateQuestion(item.id, { blocks })}
                    locale={locale}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addQuestion}
        className="w-full py-3 rounded-xl border-2 border-dashed border-black/15 dark:border-white/15 text-sm text-gray-500 hover:border-black/30 dark:hover:border-white/30 hover:text-foreground transition"
      >
        + {t.addQuestion}
      </button>

      {msg && msgType && (
        <MessageBlock type={msgType}>{msg}</MessageBlock>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="min-h-[44px] px-6 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90 disabled:opacity-50 transition"
      >
        {saving ? t.saving : t.save}
      </button>
    </div>
  );
}

// ————————————————————————
// Main admin pages manager
// ————————————————————————
type TabKey = "about" | "privacy" | "contact" | "faq";

const TABS: { key: TabKey; labelAr: string; labelEn: string }[] = [
  { key: "about", labelAr: "من نحن", labelEn: "About Us" },
  { key: "privacy", labelAr: "سياسة الخصوصية", labelEn: "Privacy Policy" },
  { key: "contact", labelAr: "اتصل بنا", labelEn: "Contact Us" },
  { key: "faq", labelAr: "الأسئلة الشائعة", labelEn: "FAQ" },
];

export default function AdminPagesPage() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [activeTab, setActiveTab] = useState<TabKey>("about");
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!isAdminUser(user)) {
      router.replace("/dashboard");
      return;
    }
    setChecked(true);
  }, [user, router]);

  if (!user || !checked) {
    return (
      <div className="min-h-[300px]">
        <LoadingScreen message={t.loading} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{t.managePagesTitle}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {locale === "ar"
              ? "تعديل محتوى الصفحات المهمة للموقع"
              : "Edit the content of important site pages"}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap text-sm">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/${tab.key}`}
              target="_blank"
              className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400"
            >
              {locale === "ar" ? tab.labelAr : tab.labelEn} ↗
            </Link>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-xl w-fit flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-background shadow-sm text-foreground"
                : "text-gray-500 hover:text-foreground"
            }`}
          >
            {locale === "ar" ? tab.labelAr : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Editor content */}
      <div className="border border-black/10 dark:border-white/10 rounded-2xl p-6">
        {activeTab === "faq" ? (
          <FaqPageEditor locale={locale} userId={user.id} />
        ) : (
          <StaticPageEditor slug={activeTab} locale={locale} userId={user.id} />
        )}
      </div>
    </div>
  );
}
