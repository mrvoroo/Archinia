"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function PortfolioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 border-b border-black/10 dark:border-white/10 bg-background/95 backdrop-blur px-4 py-3 flex justify-center">
        <Logo href="/" size="lg" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-bold text-foreground mb-2">
          خطأ في تحميل البورتفوليو
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Could not load this portfolio. Try again or go back home.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 font-medium hover:bg-black/5 dark:hover:bg-white/5"
          >
            Home
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
