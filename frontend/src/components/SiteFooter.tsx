"use client";

import Link from "next/link";
import { useLocaleStore } from "@/stores/locale-store";

const INSTAGRAM_URL = "https://www.instagram.com/mrvoroo?igsh=MWo3dnYzdGVicnVibw%3D%3D&utm_source=qr";

type Props = {
  className?: string;
  variant?: "default" | "stone" | "minimal";
};

export function SiteFooter({ className = "", variant = "default" }: Props) {
  const locale = useLocaleStore((s) => s.locale);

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
  const linkCls = `hover:underline transition-colors ${text}`;

  const links =
    locale === "ar"
      ? [
          { href: "/about", label: "من نحن" },
          { href: "/privacy", label: "سياسة الخصوصية" },
          { href: "/contact", label: "اتصل بنا" },
          { href: "/faq", label: "الأسئلة الشائعة" },
        ]
      : [
          { href: "/about", label: "About Us" },
          { href: "/privacy", label: "Privacy Policy" },
          { href: "/contact", label: "Contact Us" },
          { href: "/faq", label: "FAQ" },
        ];

  return (
    <footer
      className={`border-t py-6 text-center text-sm ${border} ${text} ${className}`}
    >
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 mb-4">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={linkCls}>
            {l.label}
          </Link>
        ))}
      </nav>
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
