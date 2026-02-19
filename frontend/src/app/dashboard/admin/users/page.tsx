"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isAdminUser } from "@/lib/supabase-auth";
import { getUsersList, type UserInfo } from "@/lib/supabase-db";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MessageBlock } from "@/components/MessageBlock";

export default function AdminUsersPage() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (!isAdminUser(user)) {
      router.replace("/dashboard");
      return;
    }
    getUsersList()
      .then((list) => {
        setUsers(list);
        setError(null);
      })
      .catch((err) => {
        setError(locale === "ar" ? "فشل تحميل قائمة المستخدمين" : "Failed to load users list");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, [user, router, locale]);

  if (!user || !isAdminUser(user)) {
    return null;
  }

  if (loading) {
    return <LoadingScreen message={locale === "ar" ? "جاري التحميل..." : "Loading..."} />;
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <Link
          href="/dashboard"
          className="text-sm underline text-gray-600 dark:text-gray-400"
        >
          {locale === "ar" ? "← العودة للوحة التحكم" : "← Back to Dashboard"}
        </Link>
      </div>
      <h1 className="text-2xl font-bold mb-4">
        {locale === "ar" ? "المستخدمين المسجلين" : "Registered Users"}
      </h1>
      {error && <MessageBlock type="error" className="mb-4">{error}</MessageBlock>}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                #
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                {locale === "ar" ? "الإيميل" : "Email"}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                {locale === "ar" ? "اسم المستخدم" : "Username"}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                {locale === "ar" ? "تاريخ التسجيل" : "Registration Date"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  {locale === "ar" ? "لا يوجد مستخدمين" : "No users found"}
                </td>
              </tr>
            ) : (
              users.map((u, index) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                    {u.email || (
                      <span className="text-gray-400 dark:text-gray-500 italic">
                        {locale === "ar" ? "غير متوفر" : "N/A"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                    {u.username ? (
                      <Link
                        href={`/p/${u.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {u.username}
                      </Link>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 italic">
                        {locale === "ar" ? "غير محدد" : "Not set"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : (
                          <span className="text-gray-400 dark:text-gray-500 italic">
                            {locale === "ar" ? "غير متوفر" : "N/A"}
                          </span>
                        )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
        {locale === "ar" ? `إجمالي المستخدمين: ${users.length}` : `Total users: ${users.length}`}
      </div>
    </div>
  );
}
