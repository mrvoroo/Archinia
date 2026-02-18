"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { VideoEmbed } from "@/components/VideoEmbed";

type VideoItem = {
  url: string;
  title?: string | null;
  description?: string | null;
  summary?: string | null;
};

type Props = {
  videos: VideoItem[];
  locale?: "ar" | "en";
};

export function VideoSlideshow({ videos, locale = "en" }: Props) {
  const [index, setIndex] = useState(0);
  const current = videos[index];

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const next = i + delta;
        if (next < 0) return videos.length - 1;
        if (next >= videos.length) return 0;
        return next;
      });
    },
    [videos.length]
  );

  if (!videos.length) return null;

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 dark:bg-black border border-neutral-800">
      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="aspect-video w-full"
          >
            <VideoEmbed
              url={current.url}
              title={current.title || undefined}
              className="w-full h-full"
            />
          </motion.div>
        </AnimatePresence>

        {videos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
              aria-label="Previous video"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
              aria-label="Next video"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className="p-4 sm:p-5 text-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {current.title && <h4 className="text-lg font-semibold text-white">{current.title}</h4>}
            {current.description && <p className="text-white/90 text-sm mt-1 leading-relaxed">{current.description}</p>}
            {current.summary && <p className="text-white/70 text-sm mt-2 italic">{current.summary}</p>}
          </motion.div>
        </AnimatePresence>
      </div>

      {videos.length > 1 && (
        <div className="px-4 pb-4 flex items-center justify-center gap-2">
          {videos.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === index ? "bg-white scale-125" : "bg-white/40 hover:bg-white/60"
              }`}
              aria-label={locale === "ar" ? `فيديو ${i + 1}` : `Video ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
