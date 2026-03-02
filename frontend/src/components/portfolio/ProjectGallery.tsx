"use client";

import { useState, useMemo } from "react";
import { VideoEmbed } from "@/components/VideoEmbed";
import { ImageLightbox } from "@/components/ImageLightbox";
import { toDriveImageUrl } from "@/lib/drive-image-url";

const IMAGE_CATEGORY_ORDER = ["plans", "sections", "facades", "3d"];

type ImageItem = {
  url: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  title?: string | null;
  description?: string | null;
  imageCategory?: string | null;
  isCover?: boolean;
  sortOrder?: number;
};

type ProjectGalleryProps = {
  title: string;
  description?: string | null;
  designConcept?: string | null;
  location?: string | null;
  area?: string | null;
  images?: ImageItem[];
  videoUrls?: Array<{ url: string; title?: string | null }>;
  highQuality?: boolean;
};

function sortImagesByCategory<T extends ImageItem>(images: T[]): T[] {
  return [...images].sort((a, b) => {
    const idxA = IMAGE_CATEGORY_ORDER.indexOf((a.imageCategory || "plans") as string);
    const idxB = IMAGE_CATEGORY_ORDER.indexOf((b.imageCategory || "plans") as string);
    if (idxA !== idxB) return idxA - idxB;
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  });
}

export function ProjectGallery({
  title,
  description,
  designConcept,
  location,
  area,
  images = [],
  videoUrls = [],
  highQuality = true,
}: ProjectGalleryProps) {
  const sortedImages = useMemo(() => sortImagesByCategory(images), [images]);
  const [lightbox, setLightbox] = useState<{
    url: string;
    title?: string | null;
    description?: string | null;
  } | null>(null);
  const cover = sortedImages.find((i) => i.isCover) || sortedImages[0];
  const rest = sortedImages.filter((img) => img !== cover);

  const imgUrl = (img: ImageItem) =>
    toDriveImageUrl(highQuality ? img.url : img.thumbnailUrl || img.url) ||
    (highQuality ? img.url : img.thumbnailUrl || img.url);

  return (
    <article className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md transition-shadow duration-300">
      {cover && (
        <button
          type="button"
          className="w-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-neutral-500 rounded-t-2xl overflow-hidden"
          onClick={() =>
            setLightbox({
              url: toDriveImageUrl(cover.url) || cover.url,
              title: cover.title || cover.caption,
              description: cover.description,
            })
          }
        >
          <div className="aspect-[16/10] sm:aspect-[2/1] relative overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            {/* eslint-disable-next-line @next/next/no-img-element -- gallery cover: dynamic external URL */}
            <img
              src={imgUrl(cover)}
              alt={cover.title || cover.caption || title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
              referrerPolicy="no-referrer"
            />
          </div>
        </button>
      )}

      <div className="p-5 sm:p-6">
        <h3 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-neutral-100">{title}</h3>
        {(location || area) && (
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {[location, area].filter(Boolean).join(" · ")}
          </p>
        )}
        {description && (
          <p className="mt-3 text-neutral-600 dark:text-neutral-300 text-sm leading-relaxed whitespace-pre-line">{description}</p>
        )}
        {designConcept && (
          <p className="mt-2 text-neutral-500 dark:text-neutral-400 text-sm italic whitespace-pre-line">{designConcept}</p>
        )}

        {rest.length > 0 && (
          <div className="mt-6 flex justify-center">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 max-w-2xl">
            {rest.map((img, i) => (
              <button
                key={i}
                type="button"
                className="aspect-square rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-neutral-500"
                onClick={() =>
                setLightbox({
                  url: toDriveImageUrl(img.url) || img.url,
                  title: img.title || img.caption,
                  description: img.description,
                })
              }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- gallery thumb: dynamic external URL */}
                <img
                  src={imgUrl(img)}
                  alt={img.title || img.caption || `${title} ${i + 2}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
            </div>
          </div>
        )}

        {videoUrls.length > 0 && (
          <div className="mt-6 space-y-4">
            {videoUrls.map((v: { url: string; title?: string | null }, i: number) => (
              <VideoEmbed key={i} url={v.url} title={v.title} />
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <ImageLightbox
          src={lightbox.url}
          alt={lightbox.title || ""}
          title={lightbox.title}
          description={lightbox.description}
          onClose={() => setLightbox(null)}
        />
      )}
    </article>
  );
}
