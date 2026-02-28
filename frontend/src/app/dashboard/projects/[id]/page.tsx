"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import {
  getProjectData,
  updateProjectData,
  deleteProjectData,
  addProjectImageData,
  updateProjectImageData,
  deleteProjectImageData,
  addProjectVideoData,
  updateProjectVideoData,
  deleteProjectVideoData,
} from "@/lib/data-service";
import type { ProjectDoc, ProjectImageDoc, ProjectPdfRow, ProjectVideoRow } from "@/lib/supabase-db";
import { toDriveImageUrl } from "@/lib/drive-image-url";
import { VideoEmbed } from "@/components/VideoEmbed";
import { PdfPreview } from "@/components/PdfPreview";
import { MessageBlock } from "@/components/MessageBlock";
import { LoadingScreen } from "@/components/LoadingScreen";
import { CompletionDatePicker } from "@/components/CompletionDatePicker";

import {
  PROJECT_TYPE_VALUES,
  PROJECT_TYPE_LABELS,
  PROJECT_STYLE_VALUES,
  PROJECT_STYLE_LABELS,
  SOFTWARE_LIST,
  MATERIALS_LIST,
  IMAGE_CATEGORY_ORDER,
  IMAGE_CATEGORY_LABELS,
  AREA_UNITS,
} from "@/lib/constants";

function parseArea(areaStr: string | null | undefined, locale: "ar" | "en"): { value: string; unitId: string } {
  if (!areaStr || !areaStr.trim()) return { value: "", unitId: "m2" };
  const s = areaStr.trim();
  for (const u of AREA_UNITS) {
    if (u.id === "other") continue;
    const label = locale === "ar" ? u.ar : u.en;
    if (label && s.endsWith(label)) {
      return { value: s.slice(0, s.length - label.length).trim(), unitId: u.id };
    }
    if (u.symbol && s.endsWith(u.symbol)) {
      return { value: s.slice(0, s.length - u.symbol.length).trim(), unitId: u.id };
    }
  }
  return { value: s, unitId: "other" };
}

const CATEGORIES = ["academic", "training", "personal", "competition", "real_work", "other"];
const STATUSES = ["design", "built", "competition", "concept", "other"];

type ProjectWithMeta = ProjectDoc & { id: string; images?: (ProjectImageDoc & { id: string })[] };

function ImageEditForm({
  img,
  locale,
  t,
  IMAGE_CATEGORY_ORDER,
  IMAGE_CATEGORY_LABELS,
  saving,
  onSave,
  onCancel,
}: {
  img: ProjectImageDoc & { id: string };
  locale: string;
  t: import("@/lib/i18n").TranslationKeys;
  IMAGE_CATEGORY_ORDER: readonly string[];
  IMAGE_CATEGORY_LABELS: Record<string, { ar: string; en: string }>;
  saving: boolean;
  onSave: (data: { title: string; description: string; caption: string; imageCategory: string; isCover: boolean }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(img.title ?? "");
  const [description, setDescription] = useState(img.description ?? "");
  const [caption, setCaption] = useState(img.caption ?? "");
  const [imageCategory, setImageCategory] = useState(img.imageCategory ?? "plans");
  const [isCover, setIsCover] = useState(!!img.isCover);
  return (
    <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50 space-y-3">
      <div className="flex gap-3 flex-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic project image URL / Google Drive */}
        <img src={toDriveImageUrl(img.url) || img.thumbnailUrl || img.url} alt="" className="w-20 h-20 object-cover rounded" referrerPolicy="no-referrer" />
        <div className="flex-1 min-w-[200px] space-y-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.imageTitle} required className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" aria-required="true" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.imageDescription} required className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" aria-required="true" />
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder={t.caption} className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" />
          <div className="flex flex-wrap items-center gap-2">
            <select value={imageCategory} onChange={(e) => setImageCategory(e.target.value)} className="border rounded-lg px-3 py-2 bg-transparent text-sm">
              {IMAGE_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>{locale === "ar" ? IMAGE_CATEGORY_LABELS[cat]?.ar : IMAGE_CATEGORY_LABELS[cat]?.en}</option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-sm">
              <input type="checkbox" checked={isCover} onChange={(e) => setIsCover(e.target.checked)} />
              {t.cover}
            </label>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={saving || !title.trim() || !description.trim()} onClick={() => onSave({ title, description, caption, imageCategory, isCover })} className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 text-sm disabled:opacity-50">
          {saving ? t.saving : t.save}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border px-3 py-1.5 text-sm">{t.cancel}</button>
      </div>
    </div>
  );
}

function VideoEditForm({
  video,
  locale,
  saving,
  onSave,
  onCancel,
}: {
  video: { url: string; title?: string | null; description?: string | null; summary?: string | null };
  locale: string;
  saving: boolean;
  onSave: (data: { url: string; title: string; description: string; summary: string }) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState(video.url ?? "");
  const [title, setTitle] = useState(video.title ?? "");
  const [description, setDescription] = useState(video.description ?? "");
  const [summary, setSummary] = useState(video.summary ?? "");
  return (
    <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50 space-y-3">
      <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={locale === "ar" ? "رابط الفيديو" : "Video URL"} className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={locale === "ar" ? "عنوان الفيديو (مطلوب)" : "Video title (required)"} required className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" aria-required="true" />
      <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder={locale === "ar" ? "وصف الفيديو (مطلوب)" : "Video description (required)"} required className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" aria-required="true" />
      <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={locale === "ar" ? "نبذة عن الفيديو" : "Video summary"} className="w-full border rounded-lg px-3 py-2 bg-transparent text-sm" />
      <div className="flex gap-2">
        <button type="button" disabled={saving || !title.trim() || !description.trim()} onClick={() => onSave({ url, title, description, summary })} className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 text-sm disabled:opacity-50">
          {saving ? (locale === "ar" ? "جاري الحفظ..." : "Saving...") : (locale === "ar" ? "حفظ" : "Save")}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border px-3 py-1.5 text-sm">{locale === "ar" ? "إلغاء" : "Cancel"}</button>
      </div>
    </div>
  );
}

export default function EditProjectPage() {
  const user = useAuthStore((s) => s.user);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [project, setProject] = useState<ProjectWithMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const [imageDescription, setImageDescription] = useState("");
  const [imageCategory, setImageCategory] = useState<string>("plans");
  const [imageCover, setImageCover] = useState(false);
  const [addingImage, setAddingImage] = useState(false);
  const [softwareUsed, setSoftwareUsed] = useState<string[]>([]);
  const [softwareCustomInput, setSoftwareCustomInput] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);
  const [materialsCustomInput, setMaterialsCustomInput] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoSummary, setVideoSummary] = useState("");
  const [addingVideo, setAddingVideo] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfTitle, setPdfTitle] = useState("");
  const [addingPdf, setAddingPdf] = useState(false);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [savingImageId, setSavingImageId] = useState<string | null>(null);
  const [savingVideoId, setSavingVideoId] = useState<string | null>(null);
  const [addMediaError, setAddMediaError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveMessageType, setSaveMessageType] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    getProjectData(id, user.id)
      .then((p) => {
        setProject(p);
        setTitleEn(p?.titleEn ?? "");
        setTitleAr(p?.titleAr ?? "");
        setDescription(p?.description ?? "");
        setProjectType(p?.projectType ?? "");
        setProjectTypeOther(p?.projectTypeOther ?? "");
        setProjectStyle(p?.projectStyle ?? "");
        setProjectStyleOther(p?.projectStyleOther ?? "");
        setCategory(p?.category ?? "");
        setCategoryOther(p?.categoryOther ?? "");
        setCompletionDate(p?.completionDate?.slice?.(0, 10) ?? "");
        setLocation(p?.location ?? "");
        (() => {
          const { value, unitId } = parseArea(p?.area, locale as "ar" | "en");
          setAreaValue(value);
          setAreaUnit(unitId);
        })();
        setStatus(p?.status ?? "");
        setStatusOther(p?.statusOther ?? "");
        setDesignConcept(p?.designConcept ?? "");
        setTagsText(Array.isArray(p?.tags) ? p.tags.join(", ") : "");
        setIsPublished(!!p?.isPublished);
        setSoftwareUsed([
          ...(Array.isArray(p?.softwareUsed) ? p.softwareUsed : []),
          ...(p?.softwareOther ? [p.softwareOther] : []),
        ]);
        setMaterials([
          ...(Array.isArray(p?.materials) ? p.materials : []),
          ...(p?.materialsOther ? [p.materialsOther] : []),
        ]);
      })
      .catch(() => router.push("/dashboard"))
      .finally(() => setLoading(false));
  }, [id, user?.id, router, locale]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id) return;
    setSaving(true);
    setSaveMessage("");
    setSaveMessageType(null);
    const timeoutMs = 52_000;
    const safetyTimer = setTimeout(() => {
      setSaving(false);
      setSaveMessageType("error");
      setSaveMessage(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال ثم أعد المحاولة." : "Request timed out. Check your connection and try again.");
    }, timeoutMs);
    try {
      const tags = tagsText.split(",").map((t) => t.trim()).filter(Boolean);
      await updateProjectData(id, user.id, {
        titleEn,
        titleAr,
        description,
        projectType: projectType || null,
        projectTypeOther: projectType === 'other' ? projectTypeOther || null : null,
        projectStyle: projectStyle || null,
        projectStyleOther: projectStyle === 'other' ? projectStyleOther || null : null,
        category: category || null,
        categoryOther: category === 'other' ? categoryOther || null : null,
        completionDate: completionDate || null,
        location: location || null,
        area: areaValue.trim()
          ? areaValue.trim() +
            (areaUnit && areaUnit !== "other"
              ? " " + (locale === "ar" ? AREA_UNITS.find((u) => u.id === areaUnit)?.ar : AREA_UNITS.find((u) => u.id === areaUnit)?.en)
              : "")
          : null,
        status: status || null,
        statusOther: status === 'other' ? statusOther || null : null,
        designConcept: designConcept || null,
        tags,
        isPublished,
        softwareUsed: softwareUsed.length ? softwareUsed : null,
        materials: materials.length ? materials : null,
      });
      clearTimeout(safetyTimer);
      setSaveMessageType("success");
      setSaveMessage(locale === "ar" ? "تم حفظ المشروع بنجاح." : "Project saved successfully.");
      setProject((p: ProjectWithMeta | null) => {
        const areaStr = areaValue.trim()
          ? areaValue.trim() +
            (areaUnit && areaUnit !== "other"
              ? " " + (locale === "ar" ? AREA_UNITS.find((u) => u.id === areaUnit)?.ar : AREA_UNITS.find((u) => u.id === areaUnit)?.en)
              : "")
          : null;
        return p ? { ...p, titleEn, titleAr, description, projectType, projectTypeOther, projectStyle, projectStyleOther, category, categoryOther, completionDate, location, area: areaStr, status, statusOther, designConcept, tags, isPublished, softwareUsed, materials } : p;
      });
    } catch (err) {
      clearTimeout(safetyTimer);
      setSaveMessageType("error");
      const msg = err instanceof Error ? err.message : "";
      const errorMsg = msg === "NETWORK_TIMEOUT" || msg.includes("timeout") ? (locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال." : "Request timed out. Check your connection.") : msg || (locale === "ar" ? "فشل الحفظ" : "Save failed");
      setSaveMessage(errorMsg);
    } finally {
      clearTimeout(safetyTimer);
      setSaving(false);
    }
  }

  async function handleAddImage(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id || !imageUrl.trim()) return;
    if (!imageTitle.trim() || !imageDescription.trim()) {
      setAddMediaError(locale === "ar" ? "عنوان الصورة ووصفها مطلوبان." : "Image title and description are required.");
      return;
    }
    setAddingImage(true);
    setAddMediaError("");
    try {
      const img = await addProjectImageData(id, user.id, {
        url: imageUrl.trim(),
        caption: imageCaption.trim() || undefined,
        title: imageTitle.trim(),
        description: imageDescription.trim(),
        imageCategory: imageCategory || "plans",
        isCover: imageCover,
      });
      if (imageCover && project?.images?.length) {
        for (const other of project.images) {
          if (other.isCover) {
            await updateProjectImageData(id, user.id, other.id, { isCover: false });
          }
        }
        setProject((p: ProjectWithMeta | null) => p ? { ...p, images: (p.images || []).map((i) => ({ ...i, isCover: false })).concat([{ ...img, isCover: true }]) } : p);
      } else {
        setProject((p: ProjectWithMeta | null) => p ? { ...p, images: [...(p.images || []), img] } : p);
      }
      setImageUrl("");
      setImageCaption("");
      setImageTitle("");
      setImageDescription("");
      setImageCategory("plans");
      setImageCover(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (locale === "ar" ? "فشل إضافة الصورة" : "Failed to add image");
      if (msg === "NETWORK_TIMEOUT" || msg.includes("timeout") || msg.includes("TIMEOUT")) {
        setAddMediaError(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال أو إعدادات Supabase." : "Request timed out. Check connection or Supabase settings.");
      } else {
        setAddMediaError(msg);
      }
    } finally {
      setAddingImage(false);
    }
  }

  async function handleRemoveImage(imageId: string) {
    if (!user?.id) return;
    try {
      await deleteProjectImageData(id, user.id, imageId);
      setProject((p: ProjectWithMeta | null) => p ? { ...p, images: (p.images || []).filter((i) => i.id !== imageId) } : p);
    } catch {}
  }

  async function handleAddVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id || !videoUrl.trim()) return;
    if (!videoTitle.trim() || !videoDescription.trim()) {
      setAddMediaError(locale === "ar" ? "عنوان الفيديو ووصفه مطلوبان." : "Video title and description are required.");
      return;
    }
    setAddingVideo(true);
    setAddMediaError("");
    try {
      const newVideo = await addProjectVideoData(id, user.id, {
        url: videoUrl.trim(),
        title: videoTitle.trim(),
        description: videoDescription.trim(),
        summary: videoSummary.trim() || null,
      });
      setProject((p: ProjectWithMeta | null) => p ? { ...p, videoUrls: [...(p.videoUrls || []), newVideo] } : p);
      setVideoUrl("");
      setVideoTitle("");
      setVideoDescription("");
      setVideoSummary("");
      setAddMediaError("");
    } catch (err) {
      console.error("[handleAddVideo] Error:", err);
      let msg = "";
      if (err instanceof Error) {
        msg = err.message;
      } else if (typeof err === "string") {
        msg = err;
      } else if (err && typeof err === "object" && "message" in err) {
        msg = String(err.message);
      } else {
        msg = locale === "ar" ? "فشل إضافة الفيديو" : "Failed to add video";
      }
      if (msg === "SESSION_EXPIRED" || msg.includes("session") || msg.includes("auth") || msg.includes("RLS")) {
        setAddMediaError(locale === "ar" ? "انتهت جلستك. سجّل الدخول مرة أخرى." : "Your session expired. Please log in again.");
      } else if (msg === "NETWORK_TIMEOUT" || msg.includes("timeout") || msg.includes("TIMEOUT")) {
        setAddMediaError(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال أو إعدادات Supabase." : "Request timed out. Check connection or Supabase settings.");
      } else if (msg === "DUPLICATE_VIDEO") {
        setAddMediaError(locale === "ar" ? "هذا الفيديو موجود بالفعل في المشروع." : "This video already exists in the project.");
      } else {
        setAddMediaError(msg || (locale === "ar" ? "فشل إضافة الفيديو. تحقق من الرابط والمشاركة." : "Failed to add video. Check the link and sharing settings."));
      }
    } finally {
      setAddingVideo(false);
    }
  }

  async function handleRemoveVideo(videoId: string) {
    if (!user?.id) return;
    try {
      await deleteProjectVideoData(id, user.id, videoId);
      setProject((p: ProjectWithMeta | null) => p ? { ...p, videoUrls: (p.videoUrls || []).filter((v) => v.id !== videoId) } : p);
    } catch {}
  }

  async function handleAddPdf(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id || !project || !pdfUrl.trim()) return;
    setAddingPdf(true);
    setAddMediaError("");
    try {
      const nextId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "pdf-" + Date.now();
      const newPdf: ProjectPdfRow = {
        id: nextId,
        url: pdfUrl.trim(),
        title: pdfTitle.trim() || null,
        sortOrder: (project.pdfUrls?.length ?? 0),
      };
      await updateProjectData(id, user.id, { pdfUrls: [...(project.pdfUrls ?? []), newPdf] });
      setProject((p: ProjectWithMeta | null) => (p ? { ...p, pdfUrls: [...(p.pdfUrls ?? []), newPdf] } : p));
      setPdfUrl("");
      setPdfTitle("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : (locale === "ar" ? "فشل إضافة الملف" : "Failed to add PDF");
      setAddMediaError(msg);
    } finally {
      setAddingPdf(false);
    }
  }

  async function handleRemovePdf(pdfId: string) {
    if (!user?.id || !project) return;
    try {
      const next = (project.pdfUrls ?? []).filter((p) => p.id !== pdfId);
      await updateProjectData(id, user.id, { pdfUrls: next });
      setProject((p: ProjectWithMeta | null) => (p ? { ...p, pdfUrls: next } : p));
    } catch {}
  }

  async function handleSaveImageEdit(imageId: string, data: { title: string; description: string; caption: string; imageCategory: string; isCover: boolean }) {
    if (!user?.id) return;
    setSavingImageId(imageId);
    try {
      if (data.isCover && project?.images?.length) {
        for (const img of project.images) {
          if (img.id !== imageId && img.isCover) {
            await updateProjectImageData(id, user.id, img.id, { isCover: false });
          }
        }
      }
      await updateProjectImageData(id, user.id, imageId, data);
      setProject((p: ProjectWithMeta | null) =>
        p ? {
          ...p,
          images: (p.images || []).map((img) =>
            img.id === imageId ? { ...img, ...data } : data.isCover ? { ...img, isCover: false } : img
          ),
        } : p
      );
      setEditingImageId(null);
    } finally {
      setSavingImageId(null);
    }
  }

  async function handleSaveVideoEdit(videoId: string, data: { url: string; title: string; description: string; summary: string }) {
    if (!user?.id) return;
    setSavingVideoId(videoId);
    try {
      await updateProjectVideoData(id, user.id, videoId, {
        url: data.url,
        title: data.title || null,
        description: data.description || null,
        summary: data.summary || null,
      });
      setProject((p: ProjectWithMeta | null) =>
        p ? { ...p, videoUrls: (p.videoUrls || []).map((v) => (v.id === videoId ? { ...v, ...data, title: data.title || null, description: data.description || null, summary: data.summary || null } : v)) } : p
      );
      setEditingVideoId(null);
    } finally {
      setSavingVideoId(null);
    }
  }

  async function handleDelete() {
    if (!user?.id) return;
    const msg = locale === "ar"
      ? "هل أنت متأكد من حذف هذا المشروع؟ لا يمكن التراجع."
      : "Are you sure you want to delete this project? This cannot be undone.";
    if (!confirm(msg)) return;
    try {
      await deleteProjectData(id, user.id);
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setSaveMessageType("error");
      setSaveMessage(locale === "ar" ? "فشل حذف المشروع" : "Failed to delete project");
    }
  }

  if (loading || !project) return <LoadingScreen message={t.loading} />;

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-gray-500 hover:underline mb-4 inline-block">{t.backToProjects}</Link>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <div className="sticky top-0 z-10 -mx-2 px-4 py-3 mb-4 rounded-lg bg-neutral-100 dark:bg-neutral-800/95 border border-neutral-200 dark:border-neutral-700 shadow-sm backdrop-blur-sm space-y-3">
          {saveMessage && (
            <MessageBlock type={saveMessageType === "success" ? "success" : "error"}>
              {saveMessage}
            </MessageBlock>
          )}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="text-xl font-bold">{t.editProject}</h1>
            <div className="flex items-center gap-2 shrink-0">
              <button type="submit" disabled={saving} className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-medium disabled:opacity-50 shadow-sm touch-manipulation">
                {saving ? t.saving : t.save}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="min-h-[44px] rounded-lg border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/30 touch-manipulation flex items-center gap-1.5"
                title={locale === "ar" ? "حذف المشروع" : "Delete project"}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
                <span className="hidden sm:inline">{locale === "ar" ? "حذف" : "Delete"}</span>
              </button>
            </div>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-training-id="task_category">
          <div>
            <label className="block text-sm font-medium mb-1">{locale === 'ar' ? 'نوع المشروع' : 'Project type'}</label>
            <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {PROJECT_TYPE_VALUES.map((ty) => (
                <option key={ty} value={ty}>
                  {locale === 'ar' ? PROJECT_TYPE_LABELS[ty].ar : PROJECT_TYPE_LABELS[ty].en}
                </option>
              ))}
            </select>
            {projectType === 'other' && (
              <input value={projectTypeOther} onChange={(e) => setProjectTypeOther(e.target.value)} placeholder={locale === 'ar' ? 'حدد نوع المشروع' : 'Specify project type'} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{locale === 'ar' ? 'التصنيف' : 'Category'}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'other' ? (locale === 'ar' ? 'أخرى' : 'Other') : c}</option>
              ))}
            </select>
            {category === 'other' && (
              <input value={categoryOther} onChange={(e) => setCategoryOther(e.target.value)} placeholder={locale === 'ar' ? 'حدد التصنيف' : 'Specify category'} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.projectStyle}</label>
            <select value={projectStyle} onChange={(e) => setProjectStyle(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {PROJECT_STYLE_VALUES.map((s) => (
                <option key={s} value={s}>{locale === 'ar' ? PROJECT_STYLE_LABELS[s].ar : PROJECT_STYLE_LABELS[s].en}</option>
              ))}
            </select>
            {projectStyle === 'other' && (
              <input value={projectStyleOther} onChange={(e) => setProjectStyleOther(e.target.value)} placeholder={locale === 'ar' ? 'حدد الطراز' : 'Specify style'} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
            )}
          </div>
          <div />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.completionDate}</label>
            <CompletionDatePicker value={completionDate} onChange={setCompletionDate} locale={locale as "ar" | "en"} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.status}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-transparent">
              <option value="">—</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s === 'other' ? (locale === 'ar' ? 'أخرى' : 'Other') : s}</option>
              ))}
            </select>
            {status === 'other' && (
              <input value={statusOther} onChange={(e) => setStatusOther(e.target.value)} placeholder={locale === 'ar' ? 'حدد الحالة' : 'Specify status'} className="mt-2 w-full border rounded-lg px-3 py-2 bg-transparent" />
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
                <input
                  type="checkbox"
                  checked={softwareUsed.includes(sw)}
                  onChange={(e) => {
                    if (e.target.checked) setSoftwareUsed((prev) => [...prev, sw]);
                    else setSoftwareUsed((prev) => prev.filter((x) => x !== sw));
                  }}
                />
                {sw}
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{locale === "ar" ? "أخرى: اكتب ثم Enter للإضافة" : "Other: type and press Enter to add"}</p>
          <div className="flex flex-wrap gap-2 items-center">
            <input
              value={softwareCustomInput}
              onChange={(e) => setSoftwareCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = softwareCustomInput.trim();
                  if (v && !softwareUsed.includes(v)) {
                    setSoftwareUsed((prev) => [...prev, v]);
                    setSoftwareCustomInput("");
                  }
                }
              }}
              placeholder={t.otherSpecify}
              className="flex-1 min-w-[140px] border rounded-lg px-3 py-2 bg-transparent"
            />
            {softwareUsed.filter((s) => !(SOFTWARE_LIST as readonly string[]).includes(s)).map((custom) => (
              <span key={custom} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm">
                {custom}
                <button type="button" onClick={() => setSoftwareUsed((prev) => prev.filter((x) => x !== custom))} className="text-red-600 hover:underline" aria-label="Remove">×</button>
              </span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.materialsUsed}</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {MATERIALS_LIST.filter((m) => m.id !== "other").map((mat) => (
              <label key={mat.id} className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={materials.includes(mat.id)}
                  onChange={(e) => {
                    if (e.target.checked) setMaterials((prev) => [...prev, mat.id]);
                    else setMaterials((prev) => prev.filter((x) => x !== mat.id));
                  }}
                />
                {locale === "ar" ? mat.ar : mat.en}
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{locale === "ar" ? "أخرى: اكتب ثم Enter للإضافة" : "Other: type and press Enter to add"}</p>
          <div className="flex flex-wrap gap-2 items-center">
            <input
              value={materialsCustomInput}
              onChange={(e) => setMaterialsCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = materialsCustomInput.trim();
                  if (v && !materials.includes(v)) {
                    setMaterials((prev) => [...prev, v]);
                    setMaterialsCustomInput("");
                  }
                }
              }}
              placeholder={t.otherSpecify}
              className="flex-1 min-w-[140px] border rounded-lg px-3 py-2 bg-transparent"
            />
            {materials.filter((id) => !MATERIALS_LIST.some((m) => m.id === id)).map((custom) => (
              <span key={custom} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm">
                {custom}
                <button type="button" onClick={() => setMaterials((prev) => prev.filter((x) => x !== custom))} className="text-red-600 hover:underline" aria-label="Remove">×</button>
              </span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.tagsComma}</label>
          <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder={locale === 'ar' ? 'سكني، حديث، مستدام' : 'residential, modern, sustainable'} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
          <span className="text-sm">{t.publishedVisible}</span>
        </label>
        {saveMessage && (
          <MessageBlock type={saveMessageType === "success" ? "success" : "error"}>
            {saveMessage}
          </MessageBlock>
        )}
        <div className="flex flex-wrap gap-2 items-center">
          <button type="submit" disabled={saving} className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 font-medium disabled:opacity-50 touch-manipulation">
            {saving ? t.saving : t.save}
          </button>
          <Link href="/dashboard" className="min-h-[44px] rounded-lg border px-4 py-2.5 inline-flex items-center touch-manipulation">{t.cancel}</Link>
          <button type="button" onClick={handleDelete} className="min-h-[44px] rounded-lg border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/30 touch-manipulation">
            {locale === "ar" ? "حذف المشروع" : "Delete project"}
          </button>
        </div>
      </form>

      <section className="mt-10 border-t pt-8" data-training-id="task_images">
        <h2 className="text-lg font-semibold mb-3">{t.images}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{locale === "ar" ? "أضف روابط الصور (رابط الصورة أو رابط Google Drive)." : "Add image URLs (image link or Google Drive link)."}</p>
        <form onSubmit={handleAddImage} className="space-y-3 mb-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder={t.imageUrlPlaceholder ?? t.imageUrl}
              className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 bg-transparent"
            />
            <select
              value={imageCategory}
              onChange={(e) => setImageCategory(e.target.value)}
              className="border rounded-lg px-3 py-2 bg-transparent"
            >
              {IMAGE_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {locale === "ar" ? IMAGE_CATEGORY_LABELS[cat].ar : IMAGE_CATEGORY_LABELS[cat].en}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 whitespace-nowrap" data-training-id="task_cover">
              <input type="checkbox" checked={imageCover} onChange={(e) => setImageCover(e.target.checked)} />
              <span className="text-sm">{t.cover}</span>
            </label>
            <button
              type="submit"
              disabled={addingImage || !imageUrl.trim() || !imageTitle.trim() || !imageDescription.trim()}
              className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 text-sm disabled:opacity-50 touch-manipulation"
            >
              {addingImage ? t.adding : t.addImage}
            </button>
            {addMediaError && <div className="col-span-full"><MessageBlock type="error">{addMediaError}</MessageBlock></div>}
          </div>
          {imageUrl.trim() && (
            <div className="rounded-lg border border-black/10 dark:border-white/10 p-2 bg-neutral-50 dark:bg-neutral-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{locale === "ar" ? "معاينة:" : "Preview:"}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={toDriveImageUrl(imageUrl.trim()) || imageUrl.trim()}
                alt=""
                className="max-h-40 w-auto max-w-full object-contain rounded"
                referrerPolicy="no-referrer"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={imageTitle}
              onChange={(e) => setImageTitle(e.target.value)}
              placeholder={t.imageTitle}
              required
              className="border rounded-lg px-3 py-2 bg-transparent"
              aria-required="true"
            />
            <input
              type="text"
              value={imageDescription}
              onChange={(e) => setImageDescription(e.target.value)}
              placeholder={t.imageDescription}
              required
              className="border rounded-lg px-3 py-2 bg-transparent"
              aria-required="true"
            />
            <input
              type="text"
              value={imageCaption}
              onChange={(e) => setImageCaption(e.target.value)}
              placeholder={t.caption}
              className="border rounded-lg px-3 py-2 bg-transparent sm:col-span-2"
            />
          </div>
        </form>
        {project.images?.length ? (
          <ul className="space-y-2">
            {project.images.map((img: ProjectImageDoc & { id: string }) => (
              <li key={img.id} className="border rounded-lg overflow-hidden">
                {editingImageId === img.id ? (
                  <ImageEditForm
                    img={img}
                    locale={locale}
                    t={t}
                    IMAGE_CATEGORY_ORDER={IMAGE_CATEGORY_ORDER}
                    IMAGE_CATEGORY_LABELS={IMAGE_CATEGORY_LABELS}
                    saving={savingImageId === img.id}
                    onSave={(data) => handleSaveImageEdit(img.id, data)}
                    onCancel={() => setEditingImageId(null)}
                  />
                ) : (
                  <div className="flex items-center gap-3 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- dynamic project image URL / Google Drive */}
                    <img src={toDriveImageUrl(img.url) || img.thumbnailUrl || img.url} alt="" className="w-20 h-20 object-cover rounded" referrerPolicy="no-referrer" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{img.title || img.caption || "—"}</p>
                      {img.description && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{img.description}</p>}
                      {img.imageCategory && (
                        <span className="text-xs text-gray-500">
                          {locale === "ar" ? IMAGE_CATEGORY_LABELS[img.imageCategory as keyof typeof IMAGE_CATEGORY_LABELS]?.ar : IMAGE_CATEGORY_LABELS[img.imageCategory as keyof typeof IMAGE_CATEGORY_LABELS]?.en}
                        </span>
                      )}
                    </div>
                    {img.isCover && <span className="text-xs bg-amber-100 dark:bg-amber-900 px-2 py-0.5 rounded">{t.cover}</span>}
                    <div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => setEditingImageId(img.id)} className="min-h-[40px] px-3 text-sm text-blue-600 dark:text-blue-400 hover:underline touch-manipulation">{t.edit}</button>
                      <button type="button" onClick={() => handleRemoveImage(img.id)} className="min-h-[40px] px-3 text-sm text-red-600 hover:underline touch-manipulation">{t.remove}</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">{t.noImagesYet}</p>
        )}
      </section>

      <section className="mt-8 border-t pt-8">
        <h2 className="text-lg font-semibold mb-3">{t.videoLinks}</h2>
        <p className="text-sm text-gray-500 mb-3">{t.videoLinksHint}</p>
        <form onSubmit={handleAddVideo} className="space-y-2 mb-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder={t.videoUrlPlaceholder ?? t.videoUrl}
              className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 bg-transparent"
            />
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder={locale === "ar" ? "عنوان الفيديو (مطلوب)" : "Video title (required)"}
              required
              className="w-40 border rounded-lg px-3 py-2 bg-transparent"
              aria-required="true"
            />
            <button
              type="submit"
              disabled={addingVideo || !videoUrl.trim() || !videoTitle.trim() || !videoDescription.trim()}
              className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 text-sm disabled:opacity-50 touch-manipulation"
            >
              {addingVideo ? t.adding : t.addVideo}
            </button>
          </div>
          {addMediaError && <MessageBlock type="error">{addMediaError}</MessageBlock>}
          {videoUrl.trim() && (
            <div className="rounded-lg border border-black/10 dark:border-white/10 p-2 bg-neutral-50 dark:bg-neutral-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{locale === "ar" ? "معاينة الفيديو:" : "Video preview:"}</p>
              <div className="max-w-lg">
                <VideoEmbed url={videoUrl.trim()} title={videoTitle.trim() || undefined} />
              </div>
            </div>
          )}
          <input
            type="text"
            value={videoDescription}
            onChange={(e) => setVideoDescription(e.target.value)}
            placeholder={locale === "ar" ? "وصف الفيديو (مطلوب)" : "Video description (required)"}
            required
            className="w-full border rounded-lg px-3 py-2 bg-transparent"
            aria-required="true"
          />
          <input
            type="text"
            value={videoSummary}
            onChange={(e) => setVideoSummary(e.target.value)}
            placeholder={locale === "ar" ? "نبذة عن الفيديو" : "Video summary / brief"}
            className="w-full border rounded-lg px-3 py-2 bg-transparent"
          />
        </form>
        {project.videoUrls?.length ? (
          <ul className="space-y-2">
            {(project.videoUrls || []).map((v: ProjectVideoRow) => (
              <li key={v.id} className="border rounded-lg overflow-hidden">
                {editingVideoId === v.id ? (
                  <VideoEditForm
                    video={v}
                    locale={locale}
                    saving={savingVideoId === v.id}
                    onSave={(data) => handleSaveVideoEdit(v.id, data)}
                    onCancel={() => setEditingVideoId(null)}
                  />
                ) : (
                  <div className="flex items-center justify-between gap-2 p-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{v.title || v.url}</p>
                      {(v.description || v.summary) && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{v.description || v.summary}</p>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => setEditingVideoId(v.id)} className="min-h-[40px] px-3 text-sm text-blue-600 dark:text-blue-400 hover:underline touch-manipulation">{t.edit}</button>
                      <button type="button" onClick={() => handleRemoveVideo(v.id)} className="min-h-[40px] px-3 text-sm text-red-600 hover:underline touch-manipulation">{t.remove}</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">{t.noVideosYet}</p>
        )}
      </section>

      <section className="mt-8 border-t pt-8">
        <h2 className="text-lg font-semibold mb-3">{locale === "ar" ? "ملفات PDF" : "PDF documents"}</h2>
        <p className="text-sm text-gray-500 mb-3">{locale === "ar" ? "أضف روابط ملفات PDF (مباشرة أو من Google Drive، مع مشاركة «أي شخص لديه الرابط»)." : "Add PDF links (direct or Google Drive with «Anyone with the link» sharing)."}</p>
        <form onSubmit={handleAddPdf} className="space-y-2 mb-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="url"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              placeholder={locale === "ar" ? "رابط PDF" : "PDF URL"}
              className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 bg-transparent"
            />
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              placeholder={locale === "ar" ? "عنوان المستند" : "Document title"}
              className="w-40 border rounded-lg px-3 py-2 bg-transparent"
            />
            <button
              type="submit"
              disabled={addingPdf || !pdfUrl.trim()}
              className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 text-sm disabled:opacity-50 touch-manipulation"
            >
              {addingPdf ? (locale === "ar" ? "جاري الإضافة…" : "Adding…") : (locale === "ar" ? "إضافة PDF" : "Add PDF")}
            </button>
          </div>
          {pdfUrl.trim() && (
            <div className="rounded-lg border border-black/10 dark:border-white/10 p-2 bg-neutral-50 dark:bg-neutral-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{locale === "ar" ? "معاينة PDF:" : "PDF preview:"}</p>
              <div className="max-w-lg">
                <PdfPreview url={pdfUrl.trim()} title={pdfTitle.trim() || undefined} />
              </div>
            </div>
          )}
        </form>
        {project.pdfUrls?.length ? (
          <ul className="space-y-4">
            {(project.pdfUrls || []).map((pdf: ProjectPdfRow) => (
              <li key={pdf.id} className="border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-2 bg-neutral-50 dark:bg-neutral-900/50 border-b">
                  <p className="text-sm font-medium truncate">{pdf.title || pdf.url}</p>
                  <button type="button" onClick={() => handleRemovePdf(pdf.id)} className="min-h-[40px] px-3 text-sm text-red-600 hover:underline touch-manipulation">{t.remove}</button>
                </div>
                <div className="p-2">
                  <PdfPreview url={pdf.url} title={pdf.title} className="max-h-[420px]" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">{locale === "ar" ? "لا توجد ملفات PDF بعد." : "No PDFs yet."}</p>
        )}
      </section>
    </div>
  );
}
