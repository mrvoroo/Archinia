"use client";

import { useState } from "react";
import { useLocaleStore } from "@/stores/locale-store";
import type { ProfileDoc } from "@/lib/supabase-db";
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

export function PortfolioTemplateClassic({ data }: { data: PortfolioData }) {
  const locale = useLocaleStore((s) => s.locale);
  const [bioExpanded, setBioExpanded] = useState(false);
  const first = data.profile?.firstName ?? "";
  const last = data.profile?.lastName ?? "";
  const name = [first, last].filter(Boolean).join(" ") || data.profile?.fullNameEn || data.profile?.fullNameAr || data.username;
  const location = [data.profile?.city, data.profile?.country].filter(Boolean).join(", ");
  const bio = data.profile?.bio ?? "";
  const bioLong = bio.length > BIO_TRUNCATE_LEN;
  const bioShow = !bioLong ? bio : (bioExpanded ? bio : bio.slice(0, BIO_TRUNCATE_LEN) + "...");

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-serif">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <header className="border-b border-stone-300 dark:border-stone-700 pb-12 mb-12">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-4xl tracking-tight font-medium">{name}</h1>
            {data.profile?.specialization && <p className="text-stone-600 dark:text-stone-400 mt-2 uppercase tracking-widest text-sm">{data.profile?.specialization}</p>}
            {location && <p className="text-stone-500 text-sm mt-1">{location}</p>}
            {bio && (
              <>
                <p className="mt-6 text-stone-600 dark:text-stone-400 leading-relaxed text-sm whitespace-pre-line">{bioShow}</p>
                {bioLong && (
                  <button
                    type="button"
                    onClick={() => setBioExpanded((e) => !e)}
                    className="text-teal-600 dark:text-teal-400 text-sm font-medium mt-2 hover:underline"
                  >
                    {bioExpanded ? (locale === "ar" ? "اعرض أقل" : "Show less") : (locale === "ar" ? "اعرض المزيد" : "Show more")}
                  </button>
                )}
              </>
            )}
            <div className="flex justify-center gap-6 mt-6 flex-wrap">
              {data.profile?.website && <a href={data.profile?.website} target="_blank" rel="noopener noreferrer" className="text-sm underline">Website</a>}
              {data.profile?.linkedinUrl && <a href={data.profile?.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">LinkedIn</a>}
              {data.profile?.instagramUrl && <a href={data.profile?.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Instagram</a>}
              {data.profile?.behanceUrl && <a href={data.profile?.behanceUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Behance</a>}
            </div>
          </div>
        </header>

        <main>
          <PortfolioEducationExperience
            education={data.profile?.education}
            courses={data.profile?.courses}
            experience={data.profile?.experience}
            locale={locale}
          />
          <PortfolioProjectAccordion projects={data.projects} locale={locale} />
          {data.projects.length === 0 && (
            <p className="text-stone-500 mt-6">No projects yet.</p>
          )}
        </main>

        <SiteFooter variant="stone" className="mt-24 pt-8" />
      </div>
    </div>
  );
}
