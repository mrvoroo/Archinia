"use client";

import { useLocaleStore } from "@/stores/locale-store";

type Props = {
  message?: string;
};

export function LoadingScreen({ message }: Props) {
  const locale = useLocaleStore((s) => s.locale);
  const defaultMsg = locale === "ar" ? "جاري التحميل..." : "Loading...";

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-8 px-4 fixed inset-0 z-50 bg-white dark:bg-neutral-950">
      <div className="relative w-20 h-20" aria-hidden>
        {/* Blueprint-style grid */}
        <div className="absolute inset-0 border-2 border-neutral-300 dark:border-neutral-600 rounded-lg opacity-60" style={{ backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)", backgroundSize: "12px 12px" }} />
        {/* Animated ruler / building outline */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-neutral-700 dark:border-neutral-300 rounded-sm animate-pulse" style={{ animationDuration: "1.2s" }} />
          <div className="absolute w-14 h-14 border border-neutral-400 dark:border-neutral-500 rounded-sm animate-blueprint-spin" />
        </div>
        {/* Corner accent - architect triangle */}
        <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-neutral-600 dark:border-neutral-400 rounded-tr" />
        <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-neutral-600 dark:border-neutral-400 rounded-bl" />
      </div>
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 animate-pulse" style={{ animationDuration: "1.5s" }}>
        {message ?? defaultMsg}
      </p>
    </div>
  );
}
