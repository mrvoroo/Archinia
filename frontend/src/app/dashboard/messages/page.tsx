"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import {
  subscribeContactMessagesByIds,
  saveUserReply,
  markAdminReplyRead,
} from "@/lib/supabase-db";
import type { ContactMessage } from "@/lib/firestore-db";
import { ContactForm } from "@/components/ContactForm";
import { LoadingScreen } from "@/components/LoadingScreen";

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

// ——— Thread bubble component ———
function ThreadBubble({
  text,
  sentAt,
  isAdmin,
  isAr,
  locale,
}: {
  text: string;
  sentAt: string | null;
  isAdmin: boolean;
  isAr: boolean;
  locale: "ar" | "en";
}) {
  return (
    <div className={`flex ${isAdmin ? (isAr ? "justify-start" : "justify-start") : (isAr ? "justify-end" : "justify-end")}`}>
      <div className={`max-w-[85%] space-y-1`}>
        <div className={`text-xs font-medium mb-1 ${isAdmin ? "text-teal-600 dark:text-teal-400" : "text-gray-500"}`}>
          {isAdmin ? "Archfolio" : (isAr ? "أنت" : "You")}
        </div>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isAdmin
              ? "bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-foreground rounded-ss-none"
              : "bg-black dark:bg-white text-white dark:text-black rounded-se-none"
          }`}
        >
          {text}
        </div>
        {sentAt && (
          <p className={`text-xs text-gray-400 ${isAdmin ? "text-start" : "text-end"}`}>
            {formatDate(sentAt, locale)}
          </p>
        )}
      </div>
    </div>
  );
}

// ——— Single message card with thread ———
function MessageCard({
  msg,
  isAr,
  locale,
  isOpen,
  onToggle,
  onUserReply,
}: {
  msg: ContactMessage;
  isAr: boolean;
  locale: "ar" | "en";
  isOpen: boolean;
  onToggle: () => void;
  onUserReply: (id: string, text: string) => Promise<void>;
}) {
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }, [isOpen, msg.replies.length]);

  const hasUnread = msg.hasUnreadAdminReply;
  const lastReply = msg.replies.at(-1);
  const canReply = lastReply?.sender === "admin"; // user can reply only when last message is from admin

  async function handleSendReply() {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await onUserReply(msg.id, replyText.trim());
      setReplyText("");
      setShowReplyBox(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-all ${
        hasUnread
          ? "border-teal-400 dark:border-teal-600"
          : msg.replies.some((r) => r.sender === "admin")
          ? "border-teal-200 dark:border-teal-800"
          : "border-black/10 dark:border-white/10"
      }`}
    >
      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-start hover:bg-black/3 dark:hover:bg-white/3 transition-colors"
      >
        <span className={`shrink-0 w-2 h-2 rounded-full ${hasUnread ? "bg-teal-500 animate-pulse" : "bg-transparent"}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium truncate">
              {msg.message.slice(0, 60)}{msg.message.length > 60 ? "…" : ""}
            </span>
            {hasUnread && (
              <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-semibold">
                {isAr ? "رد جديد!" : "New reply!"}
              </span>
            )}
            {msg.replies.some((r) => r.sender === "admin") && !hasUnread && (
              <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400">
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
          className={`shrink-0 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          aria-hidden
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Thread */}
      {isOpen && (
        <div className="border-t border-black/5 dark:border-white/5 bg-background" dir={isAr ? "rtl" : "ltr"}>
          <div className="px-4 py-4 space-y-4 max-h-[420px] overflow-y-auto">
            {/* User original message */}
            <ThreadBubble
              text={msg.message}
              sentAt={msg.createdAt}
              isAdmin={false}
              isAr={isAr}
              locale={locale}
            />

            {/* All replies in order */}
            {msg.replies.map((reply, i) => (
              <ThreadBubble
                key={i}
                text={reply.text}
                sentAt={reply.sentAt}
                isAdmin={reply.sender === "admin"}
                isAr={isAr}
                locale={locale}
              />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Reply box — show when last reply is from admin (user's turn) */}
          {canReply && (
            <div className="px-4 pb-4 border-t border-black/5 dark:border-white/5 pt-3">
              {!showReplyBox ? (
                <button
                  type="button"
                  onClick={() => setShowReplyBox(true)}
                  className="inline-flex items-center gap-1.5 text-sm text-teal-600 dark:text-teal-400 hover:underline"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="9 17 4 12 9 7" />
                    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
                  </svg>
                  {isAr ? "رد على Archfolio" : "Reply to Archfolio"}
                </button>
              ) : (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    autoFocus
                    className="w-full border border-black/15 dark:border-white/15 rounded-xl px-3 py-2.5 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-none"
                    placeholder={isAr ? "اكتب ردك هنا..." : "Write your reply here..."}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSendReply}
                      disabled={sending || !replyText.trim()}
                      className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium disabled:opacity-50 transition"
                    >
                      {sending ? (isAr ? "جاري الإرسال..." : "Sending...") : (isAr ? "إرسال" : "Send")}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowReplyBox(false); setReplyText(""); }}
                      className="px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-black/5 dark:hover:bg-white/5 transition"
                    >
                      {isAr ? "إلغاء" : "Cancel"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* If user's turn to wait */}
          {!canReply && lastReply?.sender === "user" && (
            <div className="px-4 pb-3 text-xs text-gray-400 italic text-center">
              {isAr ? "تم إرسال ردك — في انتظار رد Archfolio" : "Your reply sent — waiting for Archfolio's response"}
            </div>
          )}

          {/* If no replies yet */}
          {msg.replies.length === 0 && (
            <div className="px-4 pb-3 text-xs text-gray-400 italic text-center">
              {isAr ? "لم يتم الرد بعد..." : "No reply yet..."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ——— Main page ———
export default function UserMessagesPage() {
  const user = useAuthStore((s) => s.user);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const isAr = locale === "ar";

  const [myMessages, setMyMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const prevMessagesRef = useRef<ContactMessage[]>([]);
  // Track locally-read IDs so snapshot doesn't re-show the unread badge
  const locallyReadRef = useRef<Set<string>>(new Set());

  const setupSubscription = useCallback(() => {
    const sentIds = getSentIds();
    if (sentIds.length === 0) { setLoading(false); return () => {}; }

    const unsub = subscribeContactMessagesByIds(sentIds, (msgs) => {
      // Check for new admin replies compared to previous state
      const prev = prevMessagesRef.current;
      msgs.forEach((msg) => {
        const prevMsg = prev.find((p) => p.id === msg.id);
        const prevAdminCount = prevMsg?.replies.filter((r) => r.sender === "admin").length ?? 0;
        const newAdminCount = msg.replies.filter((r) => r.sender === "admin").length;
        if (newAdminCount > prevAdminCount) {
          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            new Notification("Archfolio", {
              body: isAr ? "لديك رد جديد على رسالتك!" : "You have a new reply to your message!",
            });
          }
        }
      });
      prevMessagesRef.current = msgs;
      // Apply locally-read overrides so badge doesn't reappear before Firestore confirms
      const withOverrides = msgs.map((m) =>
        locallyReadRef.current.has(m.id) ? { ...m, hasUnreadAdminReply: false } : m
      );
      setMyMessages(withOverrides);
      setLoading(false);
    });

    return unsub;
  }, [isAr]);

  useEffect(() => {
    if (!user) return;
    const unsub = setupSubscription();
    return () => { if (typeof unsub === "function") unsub(); };
  }, [user, setupSubscription]);

  async function handleToggle(msg: ContactMessage) {
    const isOpening = openId !== msg.id;
    setOpenId(isOpening ? msg.id : null);
    // Mark admin reply as read only when opening
    if (isOpening && msg.hasUnreadAdminReply) {
      // Mark locally immediately so badge disappears and snapshot won't revert it
      locallyReadRef.current.add(msg.id);
      setMyMessages((prev) =>
        prev.map((m) => m.id === msg.id ? { ...m, hasUnreadAdminReply: false } : m)
      );
      markAdminReplyRead(msg.id).then(() => {
        // Firestore confirmed — remove from local override set
        locallyReadRef.current.delete(msg.id);
      }).catch(() => {
        // Revert if Firestore failed
        locallyReadRef.current.delete(msg.id);
        setMyMessages((prev) =>
          prev.map((m) => m.id === msg.id ? { ...m, hasUnreadAdminReply: true } : m)
        );
      });
    }
  }

  async function handleUserReply(id: string, text: string) {
    await saveUserReply(id, text);
  }

  function handleFormSuccess() {
    setShowForm(false);
    // Re-subscribe with updated IDs
    const unsub = setupSubscription();
    return () => { if (typeof unsub === "function") unsub(); };
  }

  const unreadReplies = myMessages.filter((m) => m.hasUnreadAdminReply).length;

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            {isAr ? "رسائلي" : "My Messages"}
            {unreadReplies > 0 && (
              <span className="text-sm font-semibold bg-teal-500 text-white rounded-full px-2.5 py-0.5 animate-pulse">
                {unreadReplies}
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isAr ? "رسائلك وردود Archfolio عليها — يتحدث تلقائياً" : "Your messages & Archfolio replies — updates live"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:opacity-90 transition min-h-[44px]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          {isAr ? "رسالة جديدة" : "New Message"}
        </button>
      </div>

      {/* New message form */}
      {showForm && (
        <div className="border border-black/10 dark:border-white/10 rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-base">
            {isAr ? "إرسال رسالة جديدة" : "Send a New Message"}
          </h2>
          <ContactForm locale={locale} onSuccess={handleFormSuccess} />
        </div>
      )}

      {/* Unread banner */}
      {unreadReplies > 0 && !showForm && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span>
            {isAr
              ? `لديك ${unreadReplies} رد${unreadReplies > 1 ? " جديد" : ""} من Archfolio — اضغط على الرسالة لعرضه`
              : `You have ${unreadReplies} new repl${unreadReplies > 1 ? "ies" : "y"} — tap a message to view`}
          </span>
        </div>
      )}

      {loading ? (
        <LoadingScreen message={t.loading} />
      ) : myMessages.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-black/10 dark:border-white/10 rounded-2xl space-y-3">
          <p className="text-gray-400">
            {isAr ? "لم ترسل أي رسائل بعد." : "You haven't sent any messages yet."}
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="text-sm underline text-gray-500 hover:text-foreground"
          >
            {isAr ? "إرسال رسالة الآن" : "Send a message now"}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {myMessages.map((msg) => (
            <MessageCard
              key={msg.id}
              msg={msg}
              isAr={isAr}
              locale={locale}
              isOpen={openId === msg.id}
              onToggle={() => handleToggle(msg)}
              onUserReply={handleUserReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}
