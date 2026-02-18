"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageLightbox } from "@/components/ImageLightbox";
import { toDriveImageUrl } from "@/lib/drive-image-url";

const IMAGE_CATEGORY_ORDER = ["plans", "sections", "facades", "3d"];

type ImageItem = {
  url: string;
  thumbnailUrl?: string | null;
  title?: string | null;
  description?: string | null;
  caption?: string | null;
  imageCategory?: string | null;
  isCover?: boolean;
  sortOrder?: number;
};

function sortImages(images: ImageItem[]): ImageItem[] {
  return [...images].sort((a, b) => {
    const idxA = IMAGE_CATEGORY_ORDER.indexOf((a.imageCategory || "plans") as string);
    const idxB = IMAGE_CATEGORY_ORDER.indexOf((b.imageCategory || "plans") as string);
    if (idxA !== idxB) return idxA - idxB;
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  });
}

type Props = {
  images: ImageItem[];
  title?: string;
  highQuality?: boolean;
};

export function ImageSlideshow({ images: rawImages, title = "", highQuality = true }: Props) {
  const sorted = sortImages(rawImages);
  const cover = sorted.find((i) => i.isCover);
  const images = cover ? [cover, ...sorted.filter((i) => i !== cover)] : sorted;
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string | null; description?: string | null } | null>(null);

  const current = images[index];
  const imgUrl = (img: ImageItem) =>
    toDriveImageUrl(highQuality ? img.url : img.thumbnailUrl || img.url) ||
    (highQuality ? img.url : img.thumbnailUrl || img.url);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const next = i + delta;
        if (next < 0) return images.length - 1;
        if (next >= images.length) return 0;
        return next;
      });
    },
    [images.length]
  );

  if (!images.length) return null;

  return (
    <div className="w-full">
      <div className="relative aspect-[16/10] sm:aspect-[2/1] rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <button
              type="button"
              className="w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-500"
              onClick={() =>
                setLightbox({
                  url: toDriveImageUrl(current.url) || current.url,
                  title: current.title || current.caption,
                  description: current.description,
                })
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- slideshow: dynamic external URL */}
              <img
                src={imgUrl(current)}
                alt={current.title || current.caption || title}
                className="w-full h-full object-contain bg-neutral-900/5"
                referrerPolicy="no-referrer"
              />
            </button>
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
              aria-label="Previous"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
              aria-label="Next"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="mt-3 px-1"
        >
          {current.title && <p className="font-semibold text-neutral-900 dark:text-neutral-100">{current.title}</p>}
          {current.description && <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">{current.description}</p>}
          {current.caption && !current.title && <p className="text-sm text-neutral-500 dark:text-neutral-400">{current.caption}</p>}
        </motion.div>
      </AnimatePresence>

      {images.length > 1 && (
        <div className="mt-4 flex justify-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all ${
                i === index
                  ? "border-neutral-900 dark:border-white ring-2 ring-offset-2 ring-neutral-400 dark:ring-neutral-500"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail strip: dynamic external URL */}
              <img src={toDriveImageUrl(img.thumbnailUrl || img.url, 400) || img.thumbnailUrl || img.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.url}
          alt={lightbox.title || ""}
          title={lightbox.title}
          description={lightbox.description}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
