"use client";

type EducationItem = { institution?: string | null; degree?: string | null; year?: string | null; description?: string | null };
type CourseItem = { name?: string | null; provider?: string | null; year?: string | null; url?: string | null };
type ExperienceItem = { role?: string | null; company?: string | null; period?: string | null; description?: string | null };

type Props = {
  education?: EducationItem[] | null;
  courses?: CourseItem[] | null;
  experience?: ExperienceItem[] | null;
  locale?: "ar" | "en";
};

const labels = {
  ar: {
    education: "التعليم",
    courses: "الكورسات والدورات",
    experience: "الخبرات العملية",
  },
  en: {
    education: "Education",
    courses: "Courses & Certifications",
    experience: "Experience",
  },
};

export function PortfolioEducationExperience({ education, courses, experience, locale = "en" }: Props) {
  const t = labels[locale];
  const hasAny = (Array.isArray(education) && education.length > 0) ||
    (Array.isArray(courses) && courses.length > 0) ||
    (Array.isArray(experience) && experience.length > 0);
  if (!hasAny) return null;

  return (
    <section className="mb-12 sm:mb-16">
      <div className="space-y-10">
        {Array.isArray(education) && education.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
              {t.education}
            </h2>
            <ul className="space-y-5">
              {education.map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-neutral-200 dark:border-neutral-700">
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {item.institution || "—"}
                    {item.degree && <span className="text-neutral-600 dark:text-neutral-400 font-normal"> · {item.degree}</span>}
                  </p>
                  {item.year && <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{item.year}</p>}
                  {item.description && <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed whitespace-pre-line">{item.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(courses) && courses.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
              {t.courses}
            </h2>
            <ul className="space-y-4">
              {courses.map((item, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-2">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">{item.name || "—"}</span>
                  {(item.provider || item.year) && (
                    <span className="text-sm text-neutral-500 dark:text-neutral-400">
                      {[item.provider, item.year].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Link</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(experience) && experience.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
              {t.experience}
            </h2>
            <ul className="space-y-5">
              {experience.map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-neutral-200 dark:border-neutral-700">
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">{item.role || "—"}</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">{item.company || ""}</p>
                  {item.period && <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{item.period}</p>}
                  {item.description && <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed whitespace-pre-line">{item.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
