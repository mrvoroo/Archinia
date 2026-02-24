"use client";

import type { StaticPageBlock } from "@/lib/firestore-db";

type Props = {
  blocks: StaticPageBlock[];
  locale: "ar" | "en";
};

function resolveContent(
  block: StaticPageBlock & { contentAr?: string; contentEn?: string },
  locale: "ar" | "en"
): string {
  if (locale === "ar" && block.contentAr) return block.contentAr;
  if (locale === "en" && block.contentEn) return block.contentEn;
  return "content" in block ? (block.content ?? "") : "";
}

function resolveLabel(
  block: StaticPageBlock & { labelAr?: string; labelEn?: string },
  locale: "ar" | "en"
): string {
  if (locale === "ar" && block.labelAr) return block.labelAr;
  if (locale === "en" && block.labelEn) return block.labelEn;
  return "label" in block ? (block.label ?? "") : "";
}

export function StaticPageRenderer({ blocks, locale }: Props) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className={`space-y-5 ${locale === "ar" ? "text-right" : "text-left"}`}>
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          const text = resolveContent(block as Parameters<typeof resolveContent>[0], locale);
          if (!text) return null;
          return (
            <h2 key={i} className="text-xl font-bold text-foreground mt-8 first:mt-0">
              {text}
            </h2>
          );
        }
        if (block.type === "text") {
          const text = resolveContent(block as Parameters<typeof resolveContent>[0], locale);
          if (!text) return null;
          return (
            <p key={i} className="text-base leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {text}
            </p>
          );
        }
        if (block.type === "image") {
          return (
            <figure key={i} className="my-6">
              <div className="relative w-full max-h-[480px] overflow-hidden rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.url}
                  alt={block.caption || ""}
                  className="w-full object-contain max-h-[480px]"
                  loading="lazy"
                />
              </div>
              {block.caption && (
                <figcaption className="text-center text-sm text-gray-500 mt-2">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }
        if (block.type === "link") {
          const label = resolveLabel(block as Parameters<typeof resolveLabel>[0], locale);
          if (!label || !block.url) return null;
          return (
            <div key={i}>
              <a
                href={block.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 hover:underline font-medium"
              >
                {label}
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
