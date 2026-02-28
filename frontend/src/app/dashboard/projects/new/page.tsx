"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { createProjectData } from "@/lib/data-service";
import { CompletionDatePicker } from "@/components/CompletionDatePicker";
import { MessageBlock } from "@/components/MessageBlock";
import {
  PROJECT_TYPE_VALUES,
  PROJECT_TYPE_LABELS,
  PROJECT_STYLE_VALUES,
  PROJECT_STYLE_LABELS,
  SOFTWARE_LIST,
  MATERIALS_LIST,
  AREA_UNITS,
} from "@/lib/constants";

const CATEGORIES = ["academic", "training", "personal", "competition", "real_work", "other"];
const STATUSES = ["design", "built", "competition", "concept", "other"];

export default function NewProjectPage() {
  const user = useAuthStore((s) => s.user);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [description, setDescription] = useState("");
  const [projectType, setProjectType] = useState("");
  const [projectTypeOther, setProjectTypeOther] = useState("");
  const [projectStyle, setProjectStyle] = useState("");
  const [projectStyleOther, setProjectStyleOther] = useState("");
  const [category, setCategory] = useState("");
  const [categoryOther, setCategoryOther] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [location, setLocation] = useState("");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState<string>("m2");
  const [status, setStatus] = useState("");
  const [statusOther, setStatusOther] = useState("");
  const [designConcept, setDesignConcept] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [softwareUsed, setSoftwareUsed] = useState<string[]>([]);
  const [softwareCustomInput, setSoftwareCustomInput] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);
  const [materialsCustomInput, setMaterialsCustomInput] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id) return;
    setError("");
    setLoading(true);
    const timeoutMs = 52_000;
    const safetyTimer = setTimeout(() => {
      setLoading(false);
      setError(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال ثم أعد المحاولة." : "Request timed out. Check your connection and try again.");
    }, timeoutMs);
    try {
      const tags = tagsText.split(",").map((s) => s.trim()).filter(Boolean);
      const project = await createProjectData(user.id, {
        titleEn: titleEn || undefined,
        titleAr: titleAr || undefined,
        description: description || undefined,
        projectType: projectType || undefined,
        projectTypeOther: projectType === "other" ? projectTypeOther || undefined : undefined,
        projectStyle: projectStyle || undefined,
        projectStyleOther: projectStyle === "other" ? projectStyleOther || undefined : undefined,
        category: category || undefined,
        categoryOther: category === "other" ? categoryOther || undefined : undefined,
        completionDate: completionDate || undefined,
        location: location || undefined,
        area: areaValue.trim()
          ? areaValue.trim() +
            (areaUnit && areaUnit !== "other"
              ? " " + (locale === "ar" ? AREA_UNITS.find((u) => u.id === areaUnit)?.ar : AREA_UNITS.find((u) => u.id === areaUnit)?.en)
              : "")
          : undefined,
        status: status || undefined,
        statusOther: status === "other" ? statusOther || undefined : undefined,
        designConcept: designConcept || undefined,
        tags,
        isPublished,
        softwareUsed: softwareUsed.length ? softwareUsed : undefined,
        materials: materials.length ? materials : undefined,
      });
      clearTimeout(safetyTimer);
      router.push(`/dashboard/projects/${project.id}`);
    } catch (err) {
      clearTimeout(safetyTimer);
      const msg = err instanceof Error ? err.message : "Failed to create";
      if (msg === "SESSION_EXPIRED") {
        setError(locale === "ar" ? "انتهت جلستك. سجّل الدخول مرة أخرى ثم أعد المحاولة." : "Your session expired. Please log in again and try again.");
      } else if (msg === "NETWORK_TIMEOUT") {
        setError(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال أو إعدادات Supabase ثم أعد المحاولة." : "Request timed out. Check your connection or Supabase settings and try again.");
      } else {
        setError(msg);
      }
    } finally {
      clearTimeout(safetyTimer);
      setLoading(false);
    }
  }

  const hintAr = "املأ التفاصيل ثم احفظ. بعد الحفظ يمكنك إضافة الصور والفيديوهات وتعديلها لاحقاً.";
  const hintEn = "Fill in the details and save. After saving you can add and edit images and videos later.";

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-gray-500 hover:underline mb-4 inline-block">{t.backToProjects}</Link>

      <div
        className="w-full max-w-2xl mb-6 p-4 sm:p-5 rounded-xl border-2 border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 flex flex-col sm:flex-row gap-3 items-center justify-center text-center"
        role="alert"
      >
        <span className="shrink-0 w-10 h-10 rounded-full bg-amber-200/80 dark:bg-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300" aria-hidden>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        </span>
        <p className="w-full min-w-0 text-base font-medium text-amber-900 dark:text-amber-100 leading-relaxed text-center">
          {locale === "ar" ? hintAr : hintEn}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4" data-training-id="task_project">
        <div className="sticky top-0 z-10 -mx-2 px-4 py-3 mb-4 rounded-lg bg-neutral-100 dark:bg-neutral-800/95 border border-neutral-200 dark:border-neutral-700 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="text-xl font-bold">{t.addProject}</h1>
            <button type="submit" disabled={loading} className="min-h-[44px] shrink-0 rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-medium disabled:opacity-50 shadow-sm touch-manipulation">
              {loading ? t.saving : t.createProject}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.titleEnLabel}</label>
            <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.titleArLabel}</label>
            <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent" dir="rtl" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.projectDescription}</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{locale === "ar" ? "نوع المشروع" : "Project type"}</label>
            <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {PROJECT_TYPE_VALUES.map((ty) => (
                <option key={ty} value={ty}>{locale === "ar" ? PROJECT_TYPE_LABELS[ty].ar : PROJECT_TYPE_LABELS[ty].en}</option>
              ))}
            </select>
            {projectType === "other" && (
              <input value={projectTypeOther} onChange={(e) => setProjectTypeOther(e.target.value)} placeholder={locale === "ar" ? "حدد نوع المشروع" : "Specify"} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.projectStyle}</label>
            <select value={projectStyle} onChange={(e) => setProjectStyle(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {PROJECT_STYLE_VALUES.map((s) => (
                <option key={s} value={s}>{locale === "ar" ? PROJECT_STYLE_LABELS[s].ar : PROJECT_STYLE_LABELS[s].en}</option>
              ))}
            </select>
            {projectStyle === "other" && (
              <input value={projectStyleOther} onChange={(e) => setProjectStyleOther(e.target.value)} placeholder={locale === "ar" ? "حدد الطراز" : "Specify"} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{locale === "ar" ? "التصنيف" : "Category"}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === "other" ? (locale === "ar" ? "أخرى" : "Other") : c}</option>
              ))}
            </select>
            {category === "other" && (
              <input value={categoryOther} onChange={(e) => setCategoryOther(e.target.value)} placeholder={locale === "ar" ? "حدد التصنيف" : "Specify"} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
          <div />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.completionDate}</label>
            <CompletionDatePicker value={completionDate} onChange={setCompletionDate} locale={locale} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.status}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s === "other" ? (locale === "ar" ? "أخرى" : "Other") : s}</option>
              ))}
            </select>
            {status === "other" && (
              <input value={statusOther} onChange={(e) => setStatusOther(e.target.value)} placeholder={locale === "ar" ? "حدد الحالة" : "Specify"} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.location}</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.area}</label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder={locale === "ar" ? "مثال: 500" : "e.g. 500"}
                className="flex-1 min-w-0 border rounded-lg px-3 py-2 bg-transparent"
              />
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value)}
                className="border rounded-lg px-3 py-2 bg-transparent min-w-[100px]"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {locale === "ar" ? u.ar : u.en}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.designConcept}</label>
          <textarea value={designConcept} onChange={(e) => setDesignConcept(e.target.value)} rows={2} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.softwareUsed}</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {SOFTWARE_LIST.filter((s) => s !== "Other").map((sw) => (
              <label key={sw} className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" checked={softwareUsed.includes(sw)} onChange={(e) => { if (e.target.checked) setSoftwareUsed((p) => [...p, sw]); else setSoftwareUsed((p) => p.filter((x) => x !== sw)); }} />
                {sw}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <input value={softwareCustomInput} onChange={(e) => setSoftwareCustomInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const v = softwareCustomInput.trim(); if (v && !softwareUsed.includes(v)) { setSoftwareUsed((p) => [...p, v]); setSoftwareCustomInput(""); } } }} placeholder={t.otherSpecify} className="flex-1 min-w-[140px] border rounded-lg px-3 py-2 bg-transparent" />
            {softwareUsed.filter((s) => !(SOFTWARE_LIST as readonly string[]).includes(s)).map((custom) => (
              <span key={custom} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm">{custom} <button type="button" onClick={() => setSoftwareUsed((p) => p.filter((x) => x !== custom))} className="text-red-600 hover:underline">×</button></span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.materialsUsed}</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {MATERIALS_LIST.filter((m) => m.id !== "other").map((mat) => (
              <label key={mat.id} className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" checked={materials.includes(mat.id)} onChange={(e) => { if (e.target.checked) setMaterials((p) => [...p, mat.id]); else setMaterials((p) => p.filter((x) => x !== mat.id)); }} />
                {locale === "ar" ? mat.ar : mat.en}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <input value={materialsCustomInput} onChange={(e) => setMaterialsCustomInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const v = materialsCustomInput.trim(); if (v && !materials.includes(v)) { setMaterials((p) => [...p, v]); setMaterialsCustomInput(""); } } }} placeholder={t.otherSpecify} className="flex-1 min-w-[140px] border rounded-lg px-3 py-2 bg-transparent" />
            {materials.filter((id) => !MATERIALS_LIST.some((m) => m.id === id)).map((custom) => (
              <span key={custom} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm">{custom} <button type="button" onClick={() => setMaterials((p) => p.filter((x) => x !== custom))} className="text-red-600 hover:underline">×</button></span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.tagsComma}</label>
          <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder={locale === "ar" ? "سكني، حديث، مستدام" : "residential, modern, sustainable"} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
          <span className="text-sm">{t.publishedVisible}</span>
        </label>
        {error && <MessageBlock type="error">{error}</MessageBlock>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={loading} className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 font-medium disabled:opacity-50 touch-manipulation">
            {loading ? t.saving : t.createProject}
          </button>
          <Link href="/dashboard" className="min-h-[44px] rounded-lg border px-4 py-2.5 inline-flex items-center touch-manipulation">{t.cancel}</Link>
        </div>
      </form>
    </div>
  );
}
