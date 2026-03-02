"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { toDriveImageUrl } from "@/lib/drive-image-url";
import { ImageSlideshow } from "@/components/portfolio/ImageSlideshow";
import { VideoSlideshow } from "@/components/portfolio/VideoSlideshow";
import { PdfPreview } from "@/components/PdfPreview";
import { MATERIALS_LIST, PROJECT_STYLE_LABELS } from "@/lib/constants";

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
type Project = {
  id: string;
  titleEn?: string | null;
  titleAr?: string | null;
  description?: string | null;
  projectType?: string | null;
  projectTypeOther?: string | null;
  projectStyle?: string | null;
  projectStyleOther?: string | null;
  category?: string | null;
  categoryOther?: string | null;
  completionDate?: string | null;
  location?: string | null;
  area?: string | null;
  status?: string | null;
  statusOther?: string | null;
  designConcept?: string | null;
  tags?: string[] | null;
  softwareUsed?: string[] | null;
  softwareOther?: string | null;
  materials?: string[] | null;
  materialsOther?: string | null;
  images?: ImageItem[];
  videoUrls?: Array<{ url: string; title?: string | null; description?: string | null; summary?: string | null }>;
  pdfUrls?: Array<{ id: string; url: string; title?: string | null }>;
};

type Props = {
  projects: Project[];
  locale?: "ar" | "en";
};

const labels = {
  ar: {
    projectType: "نوع المشروع",
    category: "التصنيف",
    completionDate: "تاريخ الإنجاز",
    location: "الموقع",
    area: "المساحة",
    status: "الحالة",
    designConcept: "نبذة عن المشروع",
    projectStyle: "طراز المشروع",
    tags: "وسوم",
    close: "إغلاق",
  },
  en: {
    projectType: "Project type",
    category: "Category",
    completionDate: "Completion date",
    location: "Location",
    area: "Area",
    status: "Status",
    designConcept: "Project summary",
    projectStyle: "Project style",
    tags: "Tags",
    close: "Close",
  },
};

function materialLabel(id: string, locale: "ar" | "en"): string {
  const m = MATERIALS_LIST.find((x) => x.id === id);
  return m ? (locale === "ar" ? m.ar : m.en) : id;
}

function ProjectDetail({ project, locale, videoPaused }: { project: Project; locale: "ar" | "en"; videoPaused?: boolean }) {
  const t = labels[locale];
  const title = project.titleEn || project.titleAr || "Untitled";

  return (
    <div className="bg-neutral-50 dark:bg-neutral-900/50 rounded-xl p-5 sm:p-6 space-y-6">
      {project.description && (
        <div>
          <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">{project.description}</p>
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {project.projectType && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.projectType}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.projectType === 'other' && project.projectTypeOther ? project.projectTypeOther : project.projectType.replace("_", " ")}</dd>
          </>
        )}
        {project.category && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.category}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.category === 'other' && project.categoryOther ? project.categoryOther : project.category}</dd>
          </>
        )}
        {project.projectStyle && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.projectStyle}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">
              {project.projectStyle === 'other' && project.projectStyleOther
                ? project.projectStyleOther
                : (locale === 'ar' ? PROJECT_STYLE_LABELS[project.projectStyle as keyof typeof PROJECT_STYLE_LABELS]?.ar : PROJECT_STYLE_LABELS[project.projectStyle as keyof typeof PROJECT_STYLE_LABELS]?.en) ?? project.projectStyle}
            </dd>
          </>
        )}
        {project.completionDate && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.completionDate}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.completionDate}</dd>
          </>
        )}
        {project.location && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.location}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.location}</dd>
          </>
        )}
        {project.area && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.area}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.area}</dd>
          </>
        )}
        {project.status && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{t.status}</dt>
            <dd className="text-neutral-900 dark:text-neutral-100">{project.status === 'other' && project.statusOther ? project.statusOther : project.status}</dd>
          </>
        )}
        {(project.softwareUsed && project.softwareUsed.length > 0) && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{locale === "ar" ? "البرامج المستخدمة" : "Software used"}</dt>
            <dd className="flex flex-wrap gap-2 mt-1">
              {project.softwareUsed.map((sw) => (
                <span key={sw} className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-medium bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 shadow-sm">
                  {sw}
                </span>
              ))}
            </dd>
          </>
        )}
        {(project.materials && project.materials.length > 0) && (
          <>
            <dt className="text-neutral-500 dark:text-neutral-400 font-medium">{locale === "ar" ? "المواد المستخدمة" : "Materials used"}</dt>
            <dd className="flex flex-wrap gap-2 mt-1">
              {project.materials.map((id) => (
                <span key={id} className="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-medium bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 shadow-sm">
                  {materialLabel(id, locale)}
                </span>
              ))}
            </dd>
          </>
        )}
      </dl>

      {project.designConcept && (
        <div>
          <h4 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-1">{t.designConcept}</h4>
          <p className="text-neutral-700 dark:text-neutral-300 italic whitespace-pre-line">{project.designConcept}</p>
        </div>
      )}

      {Array.isArray(project.tags) && project.tags.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-2">{t.tags}</h4>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag, i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm text-neutral-700 dark:text-neutral-300">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {project.images && project.images.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
            {locale === "ar" ? "صور المشروع" : "Project images"}
          </h4>
          <ImageSlideshow images={project.images} title={title} />
        </div>
      )}

      {project.videoUrls && project.videoUrls.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
            {locale === "ar" ? "فيديوهات" : "Videos"}
          </h4>
          <VideoSlideshow videos={project.videoUrls} locale={locale} paused={videoPaused} />
        </div>
      )}

      {project.pdfUrls && project.pdfUrls.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
            {locale === "ar" ? "مستندات PDF" : "PDF documents"}
          </h4>
          <ul className="space-y-4">
            {project.pdfUrls.map((pdf) => (
              <li key={pdf.id}>
                <PdfPreview url={pdf.url} title={pdf.title} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function PortfolioProjectAccordion({ projects, locale = "en" }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const headerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!openId) return;
    const headerEl = headerRefs.current[openId];
    if (!headerEl) return;
    const timeout = setTimeout(() => {
      headerEl.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    }, 350);
    return () => clearTimeout(timeout);
  }, [openId]);

  if (!projects.length) return null;

  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-6">
        {locale === "ar" ? "المشاريع" : "Projects"}
      </h2>
      <ul className="space-y-3">
        {projects.map((project) => {
          const title = project.titleEn || project.titleAr || "Untitled";
          const cover = project.images?.find((i) => i.isCover) || project.images?.[0];
          const isOpen = openId === project.id;

          return (
            <motion.li
              key={project.id}
              data-project-id={project.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden transition-shadow hover:shadow-md"
            >
              <div
                ref={(el) => { headerRefs.current[project.id] = el; }}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 cursor-pointer scroll-mt-24"
                onClick={() => {
                  const next = isOpen ? null : project.id;
                  setOpenId(next);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setOpenId(isOpen ? null : project.id);
                }}
              >
                <div className="sm:w-40 sm:shrink-0 aspect-video sm:aspect-square rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- portfolio: dynamic project image URL
                    <img
                      src={toDriveImageUrl(cover.url) || cover.thumbnailUrl || cover.url}
                      alt={title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400 dark:text-neutral-500 text-sm">
                      {locale === "ar" ? "لا توجد صورة" : "No image"}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                  <h3
                    className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 truncate cursor-pointer hover:opacity-80"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenId(isOpen ? null : project.id);
                    }}
                  >
                    {title}
                  </h3>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenId(isOpen ? null : project.id);
                    }}
                    className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                    aria-label={labels[locale].close}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>
              </div>

              <div
                className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
                style={{ maxHeight: isOpen ? 4000 : 0 }}
              >
                <div className="border-t border-neutral-200 dark:border-neutral-800 px-4 pb-4 pt-2">
                  <ProjectDetail project={project} locale={locale} videoPaused={!isOpen} />
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
