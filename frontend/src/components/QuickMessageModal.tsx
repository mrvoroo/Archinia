"use client";

import { useEffect } from "react";
import { ContactForm } from "./ContactForm";

type Props = {
  locale: "ar" | "en";
  onClose: () => void;
};

export function QuickMessageModal({ locale, onClose }: Props) {
  const isAr = locale === "ar";

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9200] flex items-end sm:items-center justify-center p-0 sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* Modal — above Training bar (z-[9000]) so Send button is never covered on mobile */}
      <div className="relative z-10 w-full sm:max-w-lg bg-background rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90dvh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="sticky top-0 shrink-0 bg-background border-b border-black/10 dark:border-white/10 px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-lg">
            {isAr ? "إرسال رسالة" : "Send a Message"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition"
            aria-label={isAr ? "إغلاق" : "Close"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form — extra bottom padding on mobile so Send button stays in view when scrolling */}
        <div className="px-5 py-5 pb-24 sm:pb-5 min-h-0 flex-1 overflow-y-auto">
          <ContactForm
            locale={locale}
            compact
            onSuccess={onClose}
          />
        </div>
      </div>
    </div>
  );
}
