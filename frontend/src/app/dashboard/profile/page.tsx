"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { getProfileData, updateProfileData } from "@/lib/data-service";
import { toDriveImageUrl } from "@/lib/drive-image-url";
import type { ProfileDoc, EducationItem, CourseItem, ExperienceItem } from "@/lib/supabase-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { CompletionDatePicker } from "@/components/CompletionDatePicker";
import { MessageBlock } from "@/components/MessageBlock";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [profile, setProfile] = useState<(ProfileDoc & { id: string }) | null>(null);
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [templateId, setTemplateId] = useState<string>("minimal");
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    getProfileData(user.id)
      .then((p) => {
        if (p && (p.firstName == null && p.fullNameEn != null || p.lastName == null && p.fullNameEn != null)) {
          const parts = (p.fullNameEn || "").trim().split(/\s+/).filter(Boolean);
          p = { ...p, firstName: p.firstName ?? parts[0] ?? "", lastName: p.lastName ?? parts.slice(1).join(" ") ?? "" };
        }
        setProfile(p);
        setUsername(p?.username ?? user?.username ?? "");
        setAvatarUrl(p?.avatarUrl ?? "");
        setEducation(Array.isArray(p?.education) ? p.education : []);
        setCourses(Array.isArray(p?.courses) ? p.courses : []);
        setExperience(Array.isArray(p?.experience) ? p.experience : []);
        setTemplateId(p?.templateId === "classic" ? "classic" : "minimal");
        setIsPublic(p?.isPublic !== false);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [user?.id, user?.username]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user?.id) return;
    const form = e.currentTarget;
    const data = {
      avatarUrl: (form.querySelector('[name="avatarUrl"]') as HTMLInputElement)?.value?.trim() || avatarUrl || null,
      username: username.trim() || null,
      firstName: (form.querySelector('[name="firstName"]') as HTMLInputElement)?.value?.trim() || null,
      lastName: (form.querySelector('[name="lastName"]') as HTMLInputElement)?.value?.trim() || null,
      fullNameEn: [((form.querySelector('[name="firstName"]') as HTMLInputElement)?.value ?? "").trim(), ((form.querySelector('[name="lastName"]') as HTMLInputElement)?.value ?? "").trim()].filter(Boolean).join(" ") || null,
      fullNameAr: null as string | null,
      bio: (form.querySelector('[name="bio"]') as HTMLTextAreaElement)?.value || null,
      specialization: (form.querySelector('[name="specialization"]') as HTMLInputElement)?.value || null,
      university: (form.querySelector('[name="university"]') as HTMLInputElement)?.value || null,
      city: (form.querySelector('[name="city"]') as HTMLInputElement)?.value || null,
      country: (form.querySelector('[name="country"]') as HTMLInputElement)?.value || null,
      website: (form.querySelector('[name="website"]') as HTMLInputElement)?.value || null,
      linkedinUrl: (form.querySelector('[name="linkedinUrl"]') as HTMLInputElement)?.value || null,
      instagramUrl: (form.querySelector('[name="instagramUrl"]') as HTMLInputElement)?.value || null,
      behanceUrl: (form.querySelector('[name="behanceUrl"]') as HTMLInputElement)?.value || null,
      templateId: templateId === "classic" ? "classic" : "minimal",
      isPublic,
      education: education.length ? education : null,
      courses: courses.length ? courses : null,
      experience: experience.length ? experience : null,
    };
    setSaving(true);
    setMessage("");
    setMessageType(null);
    const timeoutMs = 52_000;
    const safetyTimer = setTimeout(() => {
      setSaving(false);
      setMessageType("error");
      setMessage(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال ثم أعد المحاولة." : "Request timed out. Check your connection and try again.");
    }, timeoutMs);
    try {
      await updateProfileData(user.id, data);
      clearTimeout(safetyTimer);
      setUser({ ...user, username: username.trim() || null });
      setProfile((p) => (p ? { ...p, ...data } : p));
      setMessageType("success");
      setMessage(
        username.trim()
          ? (locale === "ar" ? `تم الحفظ. رابط البورتفوليو: /p/${username.trim()}` : `Saved. Portfolio URL: /p/${username.trim()}`)
          : t.profileSaved
      );
    } catch (err) {
      clearTimeout(safetyTimer);
      setMessageType("error");
      const msg = err instanceof Error ? err.message : "";
      if (msg === "USERNAME_TAKEN") {
        setMessage(locale === "ar" ? "رابط البورتفوليو هذا مستخدم من حساب آخر. اختر رابطاً فريداً." : "This portfolio link is already taken. Choose a unique link.");
      } else if (msg === "USERNAME_SYNC_DENIED") {
        setMessage(locale === "ar"
          ? "تم حفظ الملف الشخصي لكن لم يُحفظ رابط البورتفوليو (صلاحيات Firestore). تحقق من قواعد الأمان لمجموعة users."
          : "Profile saved but portfolio link could not be synced (Firestore permission). Check security rules for users collection.");
      } else if (msg === "NETWORK_TIMEOUT" || msg.includes("timeout") || msg.includes("TIMEOUT")) {
        setMessage(locale === "ar" ? "انتهت مهلة الطلب. تحقق من الاتصال ثم أعد المحاولة." : "Request timed out. Check your connection and try again.");
      } else {
        setMessage(msg || t.saveFailed);
      }
    } finally {
      clearTimeout(safetyTimer);
      setSaving(false);
    }
  }

  if (loading && !profile) return <LoadingScreen message={t.loading} />;

  const displayProfile: Partial<ProfileDoc> = profile ?? {};

  return (
    <div>
      <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
        <div className="sticky top-0 z-10 -mx-4 px-4 py-3 mb-4 -mt-2 rounded-lg bg-neutral-100 dark:bg-neutral-800/95 border-b border-neutral-200 dark:border-neutral-700 shadow-sm backdrop-blur-sm space-y-3">
          {message && (
            <MessageBlock type={messageType === "success" ? "success" : "error"}>
              {message}
            </MessageBlock>
          )}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="text-xl font-bold">{t.myProfile}</h1>
            <button type="submit" disabled={saving} className="min-h-[44px] shrink-0 rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-medium disabled:opacity-50 shadow-sm touch-manipulation">
              {saving ? t.saving : t.saveProfile}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.profilePicture} ({t.profilePictureHint})</label>
          <div className="flex items-center gap-4 flex-wrap">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- dynamic external URL (Drive/user link)
              <img src={toDriveImageUrl(avatarUrl) || avatarUrl} alt="" className="w-20 h-20 rounded-full object-cover border border-black/10 dark:border-white/10" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-2xl font-semibold text-gray-500">
                {(displayProfile.firstName || displayProfile.lastName || displayProfile.fullNameEn || displayProfile.fullNameAr || user?.email)?.[0]?.toUpperCase() || "?"}
              </div>
            )}
            <div className="flex flex-col gap-2" data-training-id="task_avatar">
              <input type="hidden" name="avatarUrl" value={avatarUrl} />
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder={locale === "ar" ? "رابط الصورة أو رابط Google Drive" : "Image link or Google Drive link"}
                className="border rounded-lg px-3 py-2 bg-transparent w-64"
              />
              <span className="text-xs text-gray-500 dark:text-gray-400">{locale === "ar" ? "نفس نوع الروابط المستخدمة لصور المشاريع." : "Same link types as project images."}</span>
            </div>
          </div>
        </div>
        <div data-training-id="task_username">
          <label className="block text-sm font-medium mb-1">{t.usernamePortfolioHint}</label>
          <input
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={locale === 'ar' ? 'مثال: john-doe' : 'e.g. john-doe'}
            className="w-full border rounded-lg px-3 py-2 bg-transparent"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.firstName}</label>
            <input name="firstName" defaultValue={displayProfile.firstName ?? ""} placeholder={locale === "ar" ? "مثال: أحمد" : "e.g. Ahmed"} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.lastName}</label>
            <input name="lastName" defaultValue={displayProfile.lastName ?? ""} placeholder={locale === "ar" ? "مثال: محمد" : "e.g. Mohamed"} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
        </div>
        <div data-training-id="task_bio">
          <label className="block text-sm font-medium mb-1">{t.bio}</label>
          <textarea name="bio" rows={4} defaultValue={displayProfile.bio ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.specialization}</label>
          <input name="specialization" defaultValue={displayProfile.specialization ?? ""} placeholder={locale === 'ar' ? 'مثال: هندسة معمارية، تخطيط حضري' : 'e.g. Architecture, Urban Planning'} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.university}</label>
          <input name="university" defaultValue={displayProfile.university ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.city}</label>
            <input name="city" defaultValue={displayProfile.city ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.country}</label>
            <input name="country" defaultValue={displayProfile.country ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{t.website}</label>
          <input name="website" type="url" defaultValue={displayProfile.website ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
        </div>
        <div data-training-id="task_social" className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t.linkedin}</label>
            <input name="linkedinUrl" type="url" defaultValue={displayProfile.linkedinUrl ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.instagram}</label>
            <input name="instagramUrl" type="url" defaultValue={displayProfile.instagramUrl ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t.behance}</label>
            <input name="behanceUrl" type="url" defaultValue={displayProfile.behanceUrl ?? ""} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
          </div>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 pt-6 mt-6 space-y-4">
          <div data-training-id="task_template">
            <h2 className="text-sm font-semibold mb-2">{locale === "ar" ? "قالب البورتفوليو" : "Portfolio template"}</h2>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 bg-transparent"
            >
              <option value="minimal">{locale === "ar" ? "Minimal (بسيط)" : "Minimal (simple)"}</option>
              <option value="classic">{locale === "ar" ? "Classic (تقليدي)" : "Classic (traditional)"}</option>
            </select>
          </div>
          <div data-training-id="task_publish">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-stone-300 dark:border-stone-600"
              />
              <span className="text-sm font-medium">{locale === "ar" ? "نشر البورتفوليو للعرض العام" : "Publish portfolio (public)"}</span>
            </label>
          </div>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 pt-6 mt-6">
          <h2 className="text-lg font-semibold mb-3">{t.education}</h2>
          {education.map((item, i) => (
            <div key={i} className="mb-4 p-4 rounded-lg border border-black/10 dark:border-white/10 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={item.institution ?? ""} onChange={(e) => setEducation((prev) => { const n = [...prev]; n[i] = { ...n[i], institution: e.target.value }; return n; })} placeholder={t.institution} className="border rounded-lg px-3 py-2 bg-transparent" />
                <input value={item.degree ?? ""} onChange={(e) => setEducation((prev) => { const n = [...prev]; n[i] = { ...n[i], degree: e.target.value }; return n; })} placeholder={t.degree} className="border rounded-lg px-3 py-2 bg-transparent" />
              </div>
              <div>
                <span className="block text-sm font-medium mb-1">{t.year}</span>
                <CompletionDatePicker
                  value={item.year ?? ""}
                  onChange={(v) => setEducation((prev) => { const n = [...prev]; n[i] = { ...n[i], year: v }; return n; })}
                  locale={locale as "ar" | "en"}
                />
              </div>
              <textarea value={item.description ?? ""} onChange={(e) => setEducation((prev) => { const n = [...prev]; n[i] = { ...n[i], description: e.target.value }; return n; })} placeholder={t.bio} rows={2} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
              <button type="button" onClick={() => setEducation((prev) => prev.filter((_, j) => j !== i))} className="text-sm text-red-600 dark:text-red-400">{t.remove}</button>
            </div>
          ))}
          <button type="button" onClick={() => setEducation((prev) => [...prev, {}])} className="rounded-lg border border-black/20 dark:border-white/20 px-3 py-2 text-sm">{t.addEducation}</button>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 pt-6">
          <h2 className="text-lg font-semibold mb-3">{t.courses}</h2>
          {courses.map((item, i) => (
            <div key={i} className="mb-4 p-4 rounded-lg border border-black/10 dark:border-white/10 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={item.name ?? ""} onChange={(e) => setCourses((prev) => { const n = [...prev]; n[i] = { ...n[i], name: e.target.value }; return n; })} placeholder={t.courseName} className="border rounded-lg px-3 py-2 bg-transparent" />
                <input value={item.provider ?? ""} onChange={(e) => setCourses((prev) => { const n = [...prev]; n[i] = { ...n[i], provider: e.target.value }; return n; })} placeholder={t.provider} className="border rounded-lg px-3 py-2 bg-transparent" />
                <input value={item.url ?? ""} onChange={(e) => setCourses((prev) => { const n = [...prev]; n[i] = { ...n[i], url: e.target.value }; return n; })} placeholder="URL" className="border rounded-lg px-3 py-2 bg-transparent sm:col-span-2" />
              </div>
              <div>
                <span className="block text-sm font-medium mb-1">{t.year}</span>
                <CompletionDatePicker
                  value={item.year ?? ""}
                  onChange={(v) => setCourses((prev) => { const n = [...prev]; n[i] = { ...n[i], year: v }; return n; })}
                  locale={locale as "ar" | "en"}
                />
              </div>
              <button type="button" onClick={() => setCourses((prev) => prev.filter((_, j) => j !== i))} className="text-sm text-red-600 dark:text-red-400">{t.remove}</button>
            </div>
          ))}
          <button type="button" onClick={() => setCourses((prev) => [...prev, {}])} className="rounded-lg border border-black/20 dark:border-white/20 px-3 py-2 text-sm">{t.addCourse}</button>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 pt-6">
          <h2 className="text-lg font-semibold mb-3">{t.experience}</h2>
          {experience.map((item, i) => (
            <div key={i} className="mb-4 p-4 rounded-lg border border-black/10 dark:border-white/10 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input value={item.role ?? ""} onChange={(e) => setExperience((prev) => { const n = [...prev]; n[i] = { ...n[i], role: e.target.value }; return n; })} placeholder={t.role} className="border rounded-lg px-3 py-2 bg-transparent" />
                <input value={item.company ?? ""} onChange={(e) => setExperience((prev) => { const n = [...prev]; n[i] = { ...n[i], company: e.target.value }; return n; })} placeholder={t.company} className="border rounded-lg px-3 py-2 bg-transparent" />
                <input value={item.period ?? ""} onChange={(e) => setExperience((prev) => { const n = [...prev]; n[i] = { ...n[i], period: e.target.value }; return n; })} placeholder={t.period} className="border rounded-lg px-3 py-2 bg-transparent" />
              </div>
              <textarea value={item.description ?? ""} onChange={(e) => setExperience((prev) => { const n = [...prev]; n[i] = { ...n[i], description: e.target.value }; return n; })} placeholder={t.bio} rows={2} className="w-full border rounded-lg px-3 py-2 bg-transparent" />
              <button type="button" onClick={() => setExperience((prev) => prev.filter((_, j) => j !== i))} className="text-sm text-red-600 dark:text-red-400">{t.remove}</button>
            </div>
          ))}
          <button type="button" onClick={() => setExperience((prev) => [...prev, {}])} className="rounded-lg border border-black/20 dark:border-white/20 px-3 py-2 text-sm">{t.addExperience}</button>
        </div>

        {message && (
          <MessageBlock type={messageType === "success" ? "success" : "error"}>
            {message}
          </MessageBlock>
        )}
        <button type="submit" disabled={saving} className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-4 py-2 font-medium disabled:opacity-50">
          {saving ? t.saving : t.saveProfile}
        </button>
      </form>
    </div>
  );
}
