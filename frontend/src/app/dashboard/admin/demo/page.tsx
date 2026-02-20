"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import { getDemoPortfolio, saveDemoPortfolio } from "@/lib/supabase-db";
import { DEMO_PORTFOLIO_DATA } from "@/lib/demo-portfolio-data";
import type { PublicPortfolioData } from "@/lib/data-service";
import type { ProjectImageDoc, ProjectVideoRow, ProjectPdfRow } from "@/lib/supabase-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MessageBlock } from "@/components/MessageBlock";

function nextId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
}

export default function AdminDemoPage() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);
  const [data, setData] = useState<PublicPortfolioData | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (!isAdminUser(user)) {
      router.replace("/dashboard");
      return;
    }
    getDemoPortfolio()
      .then((firestoreData) => {
        setData(firestoreData || (DEMO_PORTFOLIO_DATA as unknown as PublicPortfolioData));
      })
      .catch(() => {
        setData(DEMO_PORTFOLIO_DATA as unknown as PublicPortfolioData);
      })
      .finally(() => setLoading(false));
  }, [user, router]);

  async function handleSave() {
    if (!data || !user?.id) return;
    setSaving(true);
    setMessage("");
    setMessageType(null);
    try {
      await saveDemoPortfolio(data, user.id);
      setMessageType("success");
      setMessage(locale === "ar" ? "تم حفظ البورتفوليو الديمو بنجاح." : "Demo portfolio saved successfully.");
    } catch (err) {
      setMessageType("error");
      const msg = err instanceof Error ? err.message : String(err);
      const isPermissionError = /permission|insufficient|PERMISSION_DENIED/i.test(msg);
      if (isPermissionError) {
        setMessage(
          locale === "ar"
            ? "صلاحيات Firestore: تأكد من نسخ محتوى الملف firestore.rules ونشره في Firebase Console → Firestore Database → Rules → Publish. راجع docs/FIREBASE_RULES.md"
            : "Firestore permissions: Make sure you copied firestore.rules and published it in Firebase Console → Firestore Database → Rules → Publish. See docs/FIREBASE_RULES.md"
        );
      } else {
        setMessage(msg || (locale === "ar" ? "فشل الحفظ" : "Save failed"));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingScreen message={t.loading} />;
  if (!user || !isAdminUser(user)) return null;
  if (!data) return <LoadingScreen message={t.loading} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:underline mb-2 inline-block">{t.backToProjects}</Link>
          <h1 className="text-2xl font-bold">{locale === "ar" ? "تعديل البورتفوليو الديمو" : "Edit Demo Portfolio"}</h1>
          <p className="text-sm text-gray-500 mt-1">{locale === "ar" ? "تعديل بيانات البورتفوليو المعروض على /p/demo" : "Edit the portfolio data shown at /p/demo"}</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="min-h-[44px] rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-medium disabled:opacity-50 shadow-sm touch-manipulation"
        >
          {saving ? t.saving : t.save}
        </button>
      </div>

      {message && (
        <MessageBlock type={messageType === "success" ? "success" : "error"} className="mb-4">
          {message}
        </MessageBlock>
      )}

      <div className="space-y-8">
        {/* Profile Section */}
        <section className="border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">{locale === "ar" ? "البروفايل" : "Profile"}</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}</label>
                <input
                  value={data.profile?.fullNameEn || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, fullNameEn: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}</label>
                <input
                  value={data.profile?.fullNameAr || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, fullNameAr: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                  dir="rtl"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{locale === "ar" ? "نبذة" : "Bio"}</label>
              <textarea
                value={data.profile?.bio || ""}
                onChange={(e) => setData({ ...data, profile: { ...data.profile, bio: e.target.value } })}
                rows={4}
                className="w-full border rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{locale === "ar" ? "التخصص" : "Specialization"}</label>
              <input
                value={data.profile?.specialization || ""}
                onChange={(e) => setData({ ...data, profile: { ...data.profile, specialization: e.target.value } })}
                className="w-full border rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الجامعة" : "University"}</label>
                <input
                  value={data.profile?.university || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, university: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "المدينة" : "City"}</label>
                <input
                  value={data.profile?.city || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, city: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الدولة" : "Country"}</label>
                <input
                  value={data.profile?.country || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, country: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "رابط الصورة الشخصية" : "Avatar URL"}</label>
                <input
                  value={data.profile?.avatarUrl || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, avatarUrl: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الموقع الإلكتروني" : "Website"}</label>
                <input
                  type="url"
                  value={data.profile?.website || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, website: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">LinkedIn</label>
                <input
                  type="url"
                  value={data.profile?.linkedinUrl || ""}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, linkedinUrl: e.target.value } })}
                  className="w-full border rounded-lg px-3 py-2 bg-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section className="border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">{locale === "ar" ? "المشاريع" : "Projects"}</h2>
          <div className="space-y-6">
            {data.projects.map((project, idx) => (
              <div key={project.id || idx} className="border rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{locale === "ar" ? "العنوان بالإنجليزية" : "Title (EN)"}</label>
                    <input
                      value={project.titleEn || ""}
                      onChange={(e) => {
                        const newProjects = [...data.projects];
                        newProjects[idx] = { ...project, titleEn: e.target.value };
                        setData({ ...data, projects: newProjects });
                      }}
                      className="w-full border rounded-lg px-3 py-2 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{locale === "ar" ? "العنوان بالعربية" : "Title (AR)"}</label>
                    <input
                      value={project.titleAr || ""}
                      onChange={(e) => {
                        const newProjects = [...data.projects];
                        newProjects[idx] = { ...project, titleAr: e.target.value };
                        setData({ ...data, projects: newProjects });
                      }}
                      className="w-full border rounded-lg px-3 py-2 bg-transparent"
                      dir="rtl"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الوصف" : "Description"}</label>
                  <textarea
                    value={project.description || ""}
                    onChange={(e) => {
                      const newProjects = [...data.projects];
                      newProjects[idx] = { ...project, description: e.target.value };
                      setData({ ...data, projects: newProjects });
                    }}
                    rows={3}
                    className="w-full border rounded-lg px-3 py-2 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{locale === "ar" ? "مفهوم التصميم" : "Design Concept"}</label>
                  <textarea
                    value={project.designConcept || ""}
                    onChange={(e) => {
                      const newProjects = [...data.projects];
                      newProjects[idx] = { ...project, designConcept: e.target.value };
                      setData({ ...data, projects: newProjects });
                    }}
                    rows={2}
                    className="w-full border rounded-lg px-3 py-2 bg-transparent"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{locale === "ar" ? "الموقع" : "Location"}</label>
                    <input
                      value={project.location || ""}
                      onChange={(e) => {
                        const newProjects = [...data.projects];
                        newProjects[idx] = { ...project, location: e.target.value };
                        setData({ ...data, projects: newProjects });
                      }}
                      className="w-full border rounded-lg px-3 py-2 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{locale === "ar" ? "المساحة" : "Area"}</label>
                    <input
                      value={project.area || ""}
                      onChange={(e) => {
                        const newProjects = [...data.projects];
                        newProjects[idx] = { ...project, area: e.target.value };
                        setData({ ...data, projects: newProjects });
                      }}
                      className="w-full border rounded-lg px-3 py-2 bg-transparent"
                    />
                  </div>
                </div>

                {/* Images */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold mb-2">{locale === "ar" ? "صور المشروع" : "Project Images"}</h3>
                  <div className="space-y-2 mb-3">
                    {(project.images ?? []).map((img, i) => (
                      <div key={(img as ProjectImageDoc & { id: string }).id || i} className="flex items-center gap-2 rounded border p-2 bg-gray-50 dark:bg-gray-800/50">
                        {(img as ProjectImageDoc & { id: string }).thumbnailUrl || (img as ProjectImageDoc).url ? (
                          <Image
                            src={((img as ProjectImageDoc & { id: string }).thumbnailUrl || (img as ProjectImageDoc).url) as string}
                            alt=""
                            width={48}
                            height={48}
                            className="w-12 h-12 object-cover rounded shrink-0"
                            unoptimized
                          />
                        ) : null}
                        <div className="flex-1 min-w-0">
                          <span className="text-sm truncate block">{(img as ProjectImageDoc).caption || (img as ProjectImageDoc).url?.slice?.(0, 40) || "—"}</span>
                          {(img as ProjectImageDoc & { isCover?: boolean }).isCover && <span className="text-xs text-green-600 dark:text-green-400">{(locale === "ar" ? "غلاف" : "Cover")}</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newProjects = [...data.projects];
                            const list = (newProjects[idx].images ?? []).filter((_, j) => j !== i);
                            newProjects[idx] = { ...newProjects[idx], images: list };
                            setData({ ...data, projects: newProjects });
                          }}
                          className="text-red-600 dark:text-red-400 text-sm px-2 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
                        >
                          {locale === "ar" ? "حذف" : "Remove"}
                        </button>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const url = (form.querySelector('[name="imgUrl"]') as HTMLInputElement)?.value?.trim();
                      const caption = (form.querySelector('[name="imgCaption"]') as HTMLInputElement)?.value?.trim() || "";
                      if (!url) return;
                      const newImg: ProjectImageDoc & { id: string; isCover?: boolean; sortOrder?: number } = {
                        id: nextId(),
                        url,
                        thumbnailUrl: url,
                        caption: caption || null,
                        imageCategory: "facades",
                        isCover: (project.images ?? []).length === 0,
                        sortOrder: (project.images ?? []).length,
                      };
                      const newProjects = [...data.projects];
                      newProjects[idx] = { ...project, images: [...(project.images ?? []), newImg] };
                      setData({ ...data, projects: newProjects });
                      form.reset();
                    }}
                    className="flex flex-wrap gap-2 items-end"
                  >
                    <input name="imgUrl" type="url" placeholder={locale === "ar" ? "رابط الصورة" : "Image URL"} className="flex-1 min-w-[180px] border rounded-lg px-3 py-2 bg-transparent text-sm" required />
                    <input name="imgCaption" type="text" placeholder={locale === "ar" ? "تعليق (اختياري)" : "Caption (optional)"} className="flex-1 min-w-[120px] border rounded-lg px-3 py-2 bg-transparent text-sm" />
                    <button type="submit" className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-3 py-2 text-sm">{locale === "ar" ? "إضافة صورة" : "Add image"}</button>
                  </form>
                </div>

                {/* Videos */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold mb-2">{locale === "ar" ? "فيديوهات" : "Videos"}</h3>
                  <div className="space-y-2 mb-3">
                    {(project.videoUrls ?? []).map((v) => (
                      <div key={v.id} className="flex items-center justify-between rounded border p-2 bg-gray-50 dark:bg-gray-800/50">
                        <span className="text-sm truncate">{v.title || v.url?.slice?.(0, 50) || "—"}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newProjects = [...data.projects];
                            newProjects[idx] = { ...newProjects[idx], videoUrls: (newProjects[idx].videoUrls ?? []).filter((x) => x.id !== v.id) };
                            setData({ ...data, projects: newProjects });
                          }}
                          className="text-red-600 dark:text-red-400 text-sm px-2 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
                        >
                          {locale === "ar" ? "حذف" : "Remove"}
                        </button>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const url = (form.querySelector('[name="videoUrl"]') as HTMLInputElement)?.value?.trim();
                      const title = (form.querySelector('[name="videoTitle"]') as HTMLInputElement)?.value?.trim() || "";
                      if (!url) return;
                      const newVideo: ProjectVideoRow = { id: nextId(), url, title: title || null, sortOrder: (project.videoUrls ?? []).length };
                      const newProjects = [...data.projects];
                      newProjects[idx] = { ...project, videoUrls: [...(project.videoUrls ?? []), newVideo] };
                      setData({ ...data, projects: newProjects });
                      form.reset();
                    }}
                    className="flex flex-wrap gap-2 items-end"
                  >
                    <input name="videoUrl" type="url" placeholder={locale === "ar" ? "رابط الفيديو (YouTube، إلخ)" : "Video URL (YouTube, etc.)"} className="flex-1 min-w-[180px] border rounded-lg px-3 py-2 bg-transparent text-sm" required />
                    <input name="videoTitle" type="text" placeholder={locale === "ar" ? "عنوان (اختياري)" : "Title (optional)"} className="flex-1 min-w-[120px] border rounded-lg px-3 py-2 bg-transparent text-sm" />
                    <button type="submit" className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-3 py-2 text-sm">{locale === "ar" ? "إضافة فيديو" : "Add video"}</button>
                  </form>
                </div>

                {/* PDFs */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold mb-2">{locale === "ar" ? "ملفات PDF" : "PDF files"}</h3>
                  <div className="space-y-2 mb-3">
                    {(project.pdfUrls ?? []).map((p) => (
                      <div key={p.id} className="flex items-center justify-between rounded border p-2 bg-gray-50 dark:bg-gray-800/50">
                        <span className="text-sm truncate">{p.title || p.url?.slice?.(0, 50) || "—"}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newProjects = [...data.projects];
                            newProjects[idx] = { ...newProjects[idx], pdfUrls: (newProjects[idx].pdfUrls ?? []).filter((x) => x.id !== p.id) };
                            setData({ ...data, projects: newProjects });
                          }}
                          className="text-red-600 dark:text-red-400 text-sm px-2 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
                        >
                          {locale === "ar" ? "حذف" : "Remove"}
                        </button>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const url = (form.querySelector('[name="pdfUrl"]') as HTMLInputElement)?.value?.trim();
                      const title = (form.querySelector('[name="pdfTitle"]') as HTMLInputElement)?.value?.trim() || "";
                      if (!url) return;
                      const newPdf: ProjectPdfRow = { id: nextId(), url, title: title || null, sortOrder: (project.pdfUrls ?? []).length };
                      const newProjects = [...data.projects];
                      newProjects[idx] = { ...project, pdfUrls: [...(project.pdfUrls ?? []), newPdf] };
                      setData({ ...data, projects: newProjects });
                      form.reset();
                    }}
                    className="flex flex-wrap gap-2 items-end"
                  >
                    <input name="pdfUrl" type="url" placeholder={locale === "ar" ? "رابط PDF (مثلاً Google Drive)" : "PDF URL (e.g. Google Drive)"} className="flex-1 min-w-[180px] border rounded-lg px-3 py-2 bg-transparent text-sm" required />
                    <input name="pdfTitle" type="text" placeholder={locale === "ar" ? "عنوان (اختياري)" : "Title (optional)"} className="flex-1 min-w-[120px] border rounded-lg px-3 py-2 bg-transparent text-sm" />
                    <button type="submit" className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-3 py-2 text-sm">{locale === "ar" ? "إضافة PDF" : "Add PDF"}</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
