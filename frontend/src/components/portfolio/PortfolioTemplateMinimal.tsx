"use client";

import { useState } from "react";
import { useLocaleStore } from "@/stores/locale-store";
import type { ProfileDoc } from "@/lib/supabase-db";
import { toDriveImageUrl } from "@/lib/drive-image-url";
import { PortfolioEducationExperience } from "@/components/portfolio/PortfolioEducationExperience";
import { PortfolioProjectAccordion } from "@/components/portfolio/PortfolioProjectAccordion";
import { SiteFooter } from "@/components/SiteFooter";

type PortfolioData = {
  username: string;
  profile: ProfileDoc | null;
  projects: Array<{
    id: string;
    titleAr?: string | null;
    titleEn?: string | null;
    description?: string | null;
    projectType?: string | null;
    projectStyle?: string | null;
    projectStyleOther?: string | null;
    category?: string | null;
    completionDate?: string | null;
    location?: string | null;
    area?: string | null;
    status?: string | null;
    designConcept?: string | null;
    tags?: string[] | null;
    images?: Array<{ url: string; thumbnailUrl?: string | null; caption?: string | null; isCover?: boolean }>;
    videoUrls?: Array<{ url: string; title?: string | null }>;
  }>;
};

const BIO_TRUNCATE_LEN = 160;

export function PortfolioTemplateMinimal({ data }: { data: PortfolioData }) {
  const locale = useLocaleStore((s) => s.locale);
  const [bioExpanded, setBioExpanded] = useState(false);
  const first = data.profile?.firstName ?? "";
  const last = data.profile?.lastName ?? "";
  const name = [first, last].filter(Boolean).join(" ") || data.profile?.fullNameEn || data.profile?.fullNameAr || data.username;
  const subtitle = [data.profile?.specialization, data.profile?.university].filter(Boolean).join(" · ");
  const bio = data.profile?.bio ?? "";
  const bioLong = bio.length > BIO_TRUNCATE_LEN;
  const bioShow = !bioLong ? bio : (bioExpanded ? bio : bio.slice(0, BIO_TRUNCATE_LEN) + "...");

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="min-w-0 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 text-center sm:text-left">
            {data.profile?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- portfolio avatar: dynamic URL
              <img src={toDriveImageUrl(data.profile.avatarUrl) || data.profile.avatarUrl} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xl font-semibold shrink-0">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 max-w-sm">
              <h1 className="text-xl sm:text-2xl font-bold truncate">{name}</h1>
              {subtitle && <p className="text-neutral-500 text-sm mt-0.5">{subtitle}</p>}
              {bio && (
                <>
                  <p className="text-neutral-600 dark:text-neutral-400 mt-1 text-sm whitespace-pre-line">{bioShow}</p>
                  {bioLong && (
                    <button
                      type="button"
                      onClick={() => setBioExpanded((e) => !e)}
                      className="text-teal-600 dark:text-teal-400 text-sm font-medium mt-1 hover:underline"
                    >
                      {bioExpanded ? (locale === "ar" ? "اعرض أقل" : "Show less") : (locale === "ar" ? "اعرض المزيد" : "Show more")}
                    </button>
                  )}
                </>
              )}
              <div className="flex flex-wrap gap-2 sm:gap-3 mt-2 justify-center sm:justify-start">
                {data.profile?.website && <a href={data.profile?.website} target="_blank" rel="noopener noreferrer" className="text-xs sm:text-sm underline">Website</a>}
                {data.profile?.linkedinUrl && <a href={data.profile?.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-xs sm:text-sm underline">LinkedIn</a>}
                {data.profile?.instagramUrl && <a href={data.profile?.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-xs sm:text-sm underline">Instagram</a>}
                {data.profile?.behanceUrl && <a href={data.profile?.behanceUrl} target="_blank" rel="noopener noreferrer" className="text-xs sm:text-sm underline">Behance</a>}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <PortfolioEducationExperience
          education={data.profile?.education}
          courses={data.profile?.courses}
          experience={data.profile?.experience}
          locale={locale}
        />
        <PortfolioProjectAccordion projects={data.projects} locale={locale} />
        {data.projects.length === 0 && (
          <p className="text-neutral-500 mt-6">No projects yet.</p>
        )}
      </main>

      <SiteFooter variant="minimal" className="mt-20" />
    </div>
  );
}
