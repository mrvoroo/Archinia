"use client";

import { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import { saveContactMessage } from "@/lib/supabase-db";
import { useAuthStore } from "@/stores/auth-store";
import type { ContactSubject } from "@/lib/firestore-db";

// —— Local storage key for sent message IDs (so user can see replies) ——
const SENT_IDS_KEY = "archfolio_sent_msg_ids";

function getSentIds(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(SENT_IDS_KEY) || "[]"); } catch { return []; }
}
function addSentId(id: string) {
  if (typeof window === "undefined") return;
  try {
    const ids = getSentIds();
    if (!ids.includes(id)) { ids.push(id); localStorage.setItem(SENT_IDS_KEY, JSON.stringify(ids)); }
  } catch {}
}

// —— EmailJS config ——
// اعمل حساب مجاني على emailjs.com وحط القيم دي في .env.local
// NEXT_PUBLIC_EMAILJS_SERVICE_ID=service_xxxxxxx
// NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=template_xxxxxxx
// NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "";
const EMAIL_ENABLED = !!(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);

type Props = {
  locale: "ar" | "en";
  onSuccess?: () => void;
  compact?: boolean;
};

const SUBJECTS: { value: ContactSubject; labelAr: string; labelEn: string }[] = [
  { value: "inquiry", labelAr: "استفسار عن الخدمات", labelEn: "Service Inquiry" },
  { value: "technical", labelAr: "مشكلة تقنية في الحساب", labelEn: "Technical Issue" },
  { value: "suggestion", labelAr: "اقتراح لتطوير المنصة", labelEn: "Platform Suggestion" },
  { value: "report", labelAr: "بلاغ عن محتوى", labelEn: "Content Report" },
];

export function ContactForm({ locale, onSuccess, compact = false }: Props) {
  const isAr = locale === "ar";
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Pre-fill email from logged-in user
  useEffect(() => {
    if (user?.email) setEmail(user.email);
    if (user?.displayName) setName(user.displayName);
  }, [user?.email, user?.displayName]);
  const [subject, setSubject] = useState<ContactSubject>("inquiry");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setStatus("sending");
    setErrorMsg("");

    try {
      // 1. حفظ في Firestore (الأساسي — لازم ينجح)
      const msgId = await saveContactMessage({ name: name.trim(), email: email.trim(), subject, message: message.trim(), replies: [], hasUnreadAdminReply: false, hasUnreadUserReply: false });
      addSentId(msgId);
    } catch {
      setStatus("error");
      setErrorMsg(
        isAr
          ? "حدث خطأ أثناء إرسال الرسالة. حاول مرة أخرى."
          : "Failed to send. Please try again."
      );
      return;
    }

    // 2. إرسال إيميل عبر EmailJS (اختياري — لو فشل مش مشكلة)
    if (EMAIL_ENABLED) {
      try {
        const subjectLabel = SUBJECTS.find((s) => s.value === subject);
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name: name.trim(),
            from_email: email.trim(),
            subject: isAr ? subjectLabel?.labelAr : subjectLabel?.labelEn,
            message: message.trim(),
            to_email: "mrvoroo@gmail.com",
          },
          EMAILJS_PUBLIC_KEY
        );
      } catch {
        // EmailJS فشل لكن الرسالة اتحفظت في Firestore — مش مشكلة
      }
    }

    setStatus("success");
    setName("");
    setEmail("");
    setSubject("inquiry");
    setMessage("");
    onSuccess?.();
  }

  const inputCls =
    "w-full border border-black/15 dark:border-white/15 rounded-xl px-4 py-3 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 transition";

  if (status === "success") {
    return (
      <div className={`rounded-2xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 text-center space-y-2 ${compact ? "px-4 py-6" : "px-6 py-8"}`}>
        <div className="text-3xl">✓</div>
        <p className="font-semibold text-green-800 dark:text-green-200 text-lg">
          {isAr ? "تم إرسال رسالتك بنجاح!" : "Message sent successfully!"}
        </p>
        <p className="text-sm text-green-700 dark:text-green-300">
          {isAr
            ? "سيقوم القسم المختص بالرد عليك في أقرب وقت."
            : "We'll get back to you as soon as possible."}
        </p>
        {!onSuccess && (
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="mt-4 text-sm underline text-green-700 dark:text-green-300"
          >
            {isAr ? "إرسال رسالة أخرى" : "Send another message"}
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" dir={isAr ? "rtl" : "ltr"}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            {isAr ? "الاسم الكامل" : "Full Name"} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            placeholder={isAr ? "أدخل اسمك الكامل" : "Enter your full name"}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            {isAr ? "البريد الإلكتروني" : "Email Address"} <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => !user?.email && setEmail(e.target.value)}
            readOnly={!!user?.email}
            className={`${inputCls} ${user?.email ? "opacity-60 cursor-default select-none" : ""}`}
            placeholder={isAr ? "example@email.com" : "example@email.com"}
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          {isAr ? "موضوع الرسالة" : "Subject"} <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {SUBJECTS.map((s) => (
            <label
              key={s.value}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                subject === s.value
                  ? "border-black dark:border-white bg-black/5 dark:bg-white/5"
                  : "border-black/10 dark:border-white/10 hover:bg-black/3 dark:hover:bg-white/3"
              }`}
            >
              <input
                type="radio"
                name="subject"
                value={s.value}
                checked={subject === s.value}
                onChange={() => setSubject(s.value)}
                className="accent-black dark:accent-white w-4 h-4 shrink-0"
              />
              <span className="text-sm">{isAr ? s.labelAr : s.labelEn}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">
          {isAr ? "تفاصيل الرسالة" : "Message"} <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputCls}
          placeholder={isAr ? "اكتب رسالتك هنا..." : "Write your message here..."}
          required
        />
      </div>

      {status === "error" && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-[48px] w-full sm:w-auto px-8 py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90 disabled:opacity-50 transition text-sm"
      >
        {status === "sending"
          ? isAr ? "جاري الإرسال..." : "Sending..."
          : isAr ? "إرسال الرسالة" : "Send Message"}
      </button>
    </form>
  );
}
