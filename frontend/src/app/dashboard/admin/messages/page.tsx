"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import {
  subscribeContactMessages,
  markMessageRead,
  markUserReplyRead,
  deleteContactMessage,
  replyToContactMessage,
} from "@/lib/supabase-db";
import type { ContactMessage, ContactSubject } from "@/lib/firestore-db";
import { LoadingScreen } from "@/components/LoadingScreen";

const SUBJECT_LABELS: Record<ContactSubject, { ar: string; en: string }> = {
  inquiry:    { ar: "استفسار عن الخدمات",    en: "Service Inquiry" },
  technical:  { ar: "مشكلة تقنية في الحساب", en: "Technical Issue" },
  suggestion: { ar: "اقتراح لتطوير المنصة",   en: "Platform Suggestion" },
  report:     { ar: "بلاغ عن محتوى",         en: "Content Report" },
};

const SUBJECT_COLORS: Record<ContactSubject, string> = {
  inquiry:    "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300",
  technical:  "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300",
  suggestion: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300",
  report:     "bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300",
};

function formatDate(iso: string | null, locale: "ar" | "en"): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}

// ————————————————————————
// Reply box component (always sends a NEW reply to the thread)
// ————————————————————————
function ReplyBox({
  msg,
  isAr,
  onReplySent,
}: {
  msg: ContactMessage;
  isAr: boolean;
  onReplySent: (id: string, text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSend() {
    if (!text.trim()) return;
    setSending(true);
    try {
      await replyToContactMessage(msg.id, text.trim());
      onReplySent(msg.id, text.trim());
      setText("");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setOpen(false);
    } catch {
      // silent
    } finally {
      setSending(false);
    }
  }

  const hasReplies = msg.replies.some((r) => r.sender === "admin");

  return (
    <div className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden">
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium hover:bg-black/3 dark:hover:bg-white/3 transition-colors"
      >
        <span className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <polyline points="9 17 4 12 9 7" />
            <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
          </svg>
          {isAr ? "رد على Archfolio" : "Reply on Archfolio"}
          {hasReplies && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-normal">
              {isAr ? "تم الرد" : "Replied"}
            </span>
          )}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg" width="14" height="14"
          viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Reply editor (expanded) */}
      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-black/5 dark:border-white/5 space-y-3">
          <p className="text-xs text-gray-400">
            {isAr
              ? "الرد هيظهر للمستخدم في محادثته فوراً."
              : "The reply will appear instantly in the user's conversation thread."}
          </p>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full border border-black/15 dark:border-white/15 rounded-xl px-3 py-2.5 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 resize-none"
            placeholder={isAr ? "اكتب ردك هنا..." : "Write your reply here..."}
            dir={isAr ? "rtl" : "ltr"}
          />
          <div className="flex gap-2 items-center flex-wrap">
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || !text.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium disabled:opacity-50 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <polyline points="9 17 4 12 9 7" />
                <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
              </svg>
              {sending
                ? (isAr ? "جاري الإرسال..." : "Sending...")
                : (isAr ? "إرسال الرد" : "Send Reply")}
            </button>
            <button
              type="button"
              onClick={() => { setOpen(false); setText(""); }}
              className="px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-black/5 dark:hover:bg-white/5 transition"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            {saved && (
              <span className="text-sm text-teal-600 dark:text-teal-400 font-medium">
                ✓ {isAr ? "تم إرسال الرد" : "Reply sent"}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ————————————————————————
// Main page
// ————————————————————————
export default function AdminMessagesPage() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const isAr = locale === "ar";

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [filter, setFilter] = useState<ContactSubject | "all">("all");
  // Track locally-read IDs so snapshot doesn't revert the optimistic update
  const locallyReadRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    if (!isAdminUser(user)) { router.replace("/dashboard"); return; }
    setChecked(true);
    const unsub = subscribeContactMessages((msgs) => {
      // Apply locally-read overrides
      const withOverrides = msgs.map((m) =>
        locallyReadRef.current.has(m.id) ? { ...m, isRead: true, hasUnreadUserReply: false } : m
      );
      setMessages(withOverrides);
      setLoading(false);
    });
    return () => unsub();
  }, [user, router]);

  async function handleOpen(msg: ContactMessage) {
    const isOpening = openId !== msg.id;
    setOpenId(isOpening ? msg.id : null);
    if (isOpening && (!msg.isRead || msg.hasUnreadUserReply)) {
      // Optimistic update immediately
      locallyReadRef.current.add(msg.id);
      setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, isRead: true, hasUnreadUserReply: false } : m));
      const ops: Promise<void>[] = [];
      if (!msg.isRead) ops.push(markMessageRead(msg.id).catch(() => {}));
      if (msg.hasUnreadUserReply) ops.push(markUserReplyRead(msg.id).catch(() => {}));
      await Promise.all(ops);
      // Firestore confirmed — remove from override set
      locallyReadRef.current.delete(msg.id);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(isAr ? "حذف هذه الرسالة؟" : "Delete this message?")) return;
    await deleteContactMessage(id).catch(() => {});
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (openId === id) setOpenId(null);
  }

  function handleReplySent(id: string, text: string) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              isRead: true,
              replies: [...m.replies, { sender: "admin" as const, text, sentAt: new Date().toISOString() }],
              hasUnreadUserReply: false,
            }
          : m
      )
    );
  }

  if (!user || !checked) {
    return <div className="min-h-[300px]"><LoadingScreen message={t.loading} /></div>;
  }

  const filtered = filter === "all" ? messages : messages.filter((m) => m.subject === filter);
  const unreadCount = messages.filter((m) => !m.isRead || m.hasUnreadUserReply).length;

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            {isAr ? "صندوق الرسائل" : "Contact Messages"}
            {unreadCount > 0 && (
              <span className="text-sm font-semibold bg-black dark:bg-white text-white dark:text-black rounded-full px-2.5 py-0.5">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isAr
              ? `${messages.length} رسالة إجمالاً`
              : `${messages.length} message${messages.length !== 1 ? "s" : ""} total`}
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "inquiry", "technical", "suggestion", "report"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-black dark:bg-white text-white dark:text-black"
                : "border border-black/15 dark:border-white/15 text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            {f === "all" ? (isAr ? "الكل" : "All") : (isAr ? SUBJECT_LABELS[f].ar : SUBJECT_LABELS[f].en)}
            {f !== "all" && (
              <span className="ms-1.5 text-xs opacity-60">
                ({messages.filter((m) => m.subject === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingScreen message={t.loading} />
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400 border border-dashed border-black/10 dark:border-white/10 rounded-2xl">
          {isAr ? "لا توجد رسائل." : "No messages yet."}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className={`border rounded-xl overflow-hidden transition-colors ${
                !msg.isRead ? "border-black dark:border-white" : "border-black/10 dark:border-white/10"
              }`}
            >
              {/* Header row */}
              <button
                type="button"
                onClick={() => handleOpen(msg)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-start hover:bg-black/3 dark:hover:bg-white/3 transition-colors"
              >
                <span className={`shrink-0 w-2 h-2 rounded-full ${!msg.isRead ? "bg-black dark:bg-white" : "bg-transparent"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm ${!msg.isRead ? "font-semibold" : "font-normal"}`}>
                      {msg.name}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SUBJECT_COLORS[msg.subject]}`}>
                      {isAr ? SUBJECT_LABELS[msg.subject].ar : SUBJECT_LABELS[msg.subject].en}
                    </span>
                    {msg.replies.some((r) => r.sender === "admin") && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-medium">
                        {isAr ? "تم الرد" : "Replied"}
                      </span>
                    )}
                    {msg.hasUnreadUserReply && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold animate-pulse">
                        {isAr ? "رد من المستخدم!" : "User replied!"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{msg.email}</p>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <span className="text-xs text-gray-400 hidden sm:block">{formatDate(msg.createdAt, locale)}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    className={`transition-transform duration-200 text-gray-400 ${openId === msg.id ? "rotate-180" : ""}`}
                    aria-hidden
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </button>

              {/* Expanded content */}
              {openId === msg.id && (
                <div className="px-5 pb-5 pt-2 bg-background border-t border-black/5 dark:border-white/5 space-y-4">
                  <div className="text-xs text-gray-400 sm:hidden">{formatDate(msg.createdAt, locale)}</div>

                  {/* Sender info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-xs text-gray-400 block mb-0.5">{isAr ? "الاسم" : "Name"}</span>
                      <span className="font-medium">{msg.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 block mb-0.5">{isAr ? "البريد الإلكتروني" : "Email"}</span>
                      <a href={`mailto:${msg.email}`} className="font-medium text-amber-700 dark:text-amber-400 hover:underline">
                        {msg.email}
                      </a>
                    </div>
                  </div>

                  {/* Thread view */}
                  <div className="space-y-2">
                    {/* Original message */}
                    <div>
                      <span className="text-xs text-gray-400 block mb-1">{isAr ? "رسالة المستخدم" : "User Message"}</span>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap bg-black/3 dark:bg-white/3 rounded-xl px-4 py-3">
                        {msg.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(msg.createdAt, locale)}</p>
                    </div>

                    {/* Replies thread */}
                    {msg.replies.map((reply, i) => {
                      const isAdmin = reply.sender === "admin";
                      const isLastUserReply = reply.sender === "user" && i === msg.replies.length - 1;
                      return (
                        <div key={i}>
                          <span className={`text-xs block mb-1 flex items-center gap-1.5 ${isAdmin ? "text-teal-600 dark:text-teal-400" : "text-amber-600 dark:text-amber-400"}`}>
                            {isAdmin ? (isAr ? "ردك" : "Your Reply") : (isAr ? "رد المستخدم" : "User Reply")}
                            {isLastUserReply && msg.hasUnreadUserReply && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold animate-pulse">
                                {isAr ? "جديد!" : "New!"}
                              </span>
                            )}
                          </span>
                          <p className={`text-sm leading-relaxed whitespace-pre-wrap rounded-xl px-4 py-3 border ${
                            isAdmin
                              ? "bg-teal-50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800"
                              : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800"
                          }`}>
                            {reply.text}
                          </p>
                          {reply.sentAt && (
                            <p className="text-xs text-gray-400 mt-1">{formatDate(reply.sentAt, locale)}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply on Archfolio */}
                  <ReplyBox msg={msg} isAr={isAr} onReplySent={handleReplySent} />

                  {/* Action buttons */}
                  <div className="flex gap-3 pt-1 flex-wrap">
                    <a
                      href={`mailto:${msg.email}?subject=Re: ${isAr ? SUBJECT_LABELS[msg.subject].ar : SUBJECT_LABELS[msg.subject].en}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black/15 dark:border-white/15 text-sm hover:bg-black/5 dark:hover:bg-white/5 transition"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                      {isAr ? "رد بالإيميل" : "Reply via Email"}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                      {isAr ? "حذف" : "Delete"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
