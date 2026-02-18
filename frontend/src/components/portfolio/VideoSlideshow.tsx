"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { VideoEmbed } from "@/components/VideoEmbed";
import { getVideoThumbnailUrl } from "@/lib/drive-image-url";

type VideoItem = {
  url: string;
  title?: string | null;
  description?: string | null;
  summary?: string | null;
  id?: string;
};

type Props = {
  videos: VideoItem[];
  locale?: "ar" | "en";
  /** عند true يتم إرسال أمر إيقاف للفيديو (بدون إزالة المحتوى) */
  paused?: boolean;
};

const playIcon = (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" className="opacity-90">
    <path d="M8 5v14l11-7z" />
  </svg>
);
const playIconSmall = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

export function VideoSlideshow({ videos, locale = "en", paused = false }: Props) {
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

  const videoLabel = locale === "ar" ? "فيديو" : "Video";

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-neutral-900 dark:bg-black border border-neutral-800">
      {/* السلايد الرئيسي: الفيديو الحالي + أزرار تنقل */}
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
              paused={paused}
            />
          </motion.div>
        </AnimatePresence>

        {videos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur-sm z-10"
              aria-label={locale === "ar" ? "فيديو سابق" : "Previous video"}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur-sm z-10"
              aria-label={locale === "ar" ? "فيديو تالي" : "Next video"}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* عنوان ووصف الفيديو الحالي */}
      <div className="p-4 sm:p-5 text-white border-b border-neutral-700">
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

      {/* قائمة الفيديوهات تحت السلايد: كل الفيديوهات جنب بعض، النقر يروح لفيديو معين */}
      <div className="p-3 sm:p-4">
        <p className="text-white/70 text-xs sm:text-sm mb-3">
          {videos.length === 1
            ? (locale === "ar" ? "فيديو واحد" : "1 video")
            : (locale === "ar" ? `عدد الفيديوهات: ${videos.length}` : `${videos.length} videos`)}
        </p>
        <div className="flex justify-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-neutral-600 scrollbar-track-transparent">
          {videos.map((v, i) => {
            const thumbUrl = getVideoThumbnailUrl(v.url);
            return (
              <button
                key={v.id ?? i}
                type="button"
                onClick={() => setIndex(i)}
                className={`shrink-0 w-28 sm:w-36 rounded-xl overflow-hidden border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 ${
                  i === index
                    ? "border-white bg-white/10 scale-[1.02]"
                    : "border-neutral-600 hover:border-neutral-500 bg-neutral-800/80 hover:bg-neutral-700/80"
                }`}
                aria-label={`${videoLabel} ${i + 1}: ${v.title || ""}`}
                aria-current={i === index ? "true" : undefined}
              >
                <div className="aspect-video w-full bg-neutral-800 relative overflow-hidden">
                  {thumbUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element -- video thumbnail from YouTube/Vimeo/Drive */}
                      <img
                        src={thumbUrl}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                        <span className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-neutral-900">
                          {playIconSmall}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/80">
                      {playIcon}
                    </div>
                  )}
                </div>
                <div className="p-2 text-left bg-neutral-900/80">
                  <p className="text-white text-xs font-medium truncate">{v.title || `${videoLabel} ${i + 1}`}</p>
                </div>
              </button>
            );
          })}
        </div>
        {videos.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-3">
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
    </div>
  );
}
