"use client";


const INSTAGRAM_URL = "https://www.instagram.com/piaaz_team?igsh=ZWQyN3Bma3Rod2sy&utm_source=qr";

type Props = {
  className?: string;
  variant?: "default" | "stone" | "minimal";
};

export function SiteFooter({ className = "", variant = "default" }: Props) {
  const border =
    variant === "stone"
      ? "border-stone-300 dark:border-stone-700"
      : variant === "minimal"
        ? "border-neutral-200 dark:border-neutral-800"
        : "border-black/10 dark:border-white/10";
  const text =
    variant === "stone"
      ? "text-stone-500"
      : variant === "minimal"
        ? "text-neutral-500"
        : "text-gray-500 dark:text-gray-400";
  const goldMuted = "text-amber-700/75 dark:text-amber-400/70 hover:underline";

  return (
    <footer
      className={`border-t py-6 text-center text-sm ${border} ${text} ${className}`}
    >
      <div>
        <span>Designed by </span>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={goldMuted}
        >
          MrVoroo
        </a>
      </div>
    </footer>
  );
}
