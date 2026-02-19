"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import { getDemoPortfolio, saveDemoPortfolio } from "@/lib/supabase-db";
import { DEMO_PORTFOLIO_DATA } from "@/lib/demo-portfolio-data";
import type { PublicPortfolioData } from "@/lib/data-service";
import type { ProfileDoc, ProjectDoc, ProjectImageDoc } from "@/lib/supabase-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MessageBlock } from "@/components/MessageBlock";
import { CompletionDatePicker } from "@/components/CompletionDatePicker";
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
      setMessage(err instanceof Error ? err.message : (locale === "ar" ? "فشل الحفظ" : "Save failed"));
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
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
