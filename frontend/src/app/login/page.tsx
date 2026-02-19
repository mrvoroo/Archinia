"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isSupabaseEnabled, isLocalEnvironment, signInWithEmail, signInWithGoogle, LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD } from "@/lib/supabase-auth";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { MessageBlock } from "@/components/MessageBlock";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      console.log("[Login] Attempting sign in...", { email: email.substring(0, 3) + "***", isSupabaseEnabled });
      const user = await signInWithEmail(email, password);
      console.log("[Login] Sign in result:", { userId: user?.id, email: user?.email });
      if (!user) {
        throw new Error(locale === "ar" ? "فشل تسجيل الدخول" : "Sign in failed");
      }
      setUser(user);
      setAuthReady(true);
      console.log("[Login] User set, redirecting...");
      await router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error("[Login] Error:", err);
      let msg = "";
      if (err instanceof Error) {
        msg = err.message;
      } else if (typeof err === "string") {
        msg = err;
      } else {
        msg = locale === "ar" ? "فشل تسجيل الدخول" : "Login failed";
      }
      const isLocalAdminAttempt = email.trim().toLowerCase() === (LOCAL_ADMIN_EMAIL || "admin@local.dev").toLowerCase() && password === (LOCAL_ADMIN_PASSWORD || "admin");
      if (isSupabaseEnabled && isLocalAdminAttempt) {
        setError(locale === "ar"
          ? "حساب الأدمن المحلي (admin@local.dev) يعمل فقط عند إيقاف Firebase. استخدم مستخدماً من Firebase (Console → Authentication → Add user) أو سجّل الدخول بـ Google."
          : "Local admin (admin@local.dev) only works when Firebase is off. Use a Firebase user (Console → Authentication → Add user) or sign in with Google.");
      } else if (msg.toLowerCase().includes("invalid login") || msg.toLowerCase().includes("invalid") || msg.toLowerCase().includes("email") || msg.toLowerCase().includes("password")) {
        setError(locale === "ar" ? "البريد أو كلمة المرور غير صحيحة." : "Invalid email or password.");
      } else if (msg.includes("not configured") && !isSupabaseEnabled) {
        setError(locale === "ar" ? `Firebase غير مفعّل. للتجربة المحلية استخدم: ${LOCAL_ADMIN_EMAIL} / admin` : `Firebase not configured. For local use: ${LOCAL_ADMIN_EMAIL} / admin`);
      } else {
        setError(msg || (locale === "ar" ? "فشل تسجيل الدخول. تحقق من الاتصال." : "Login failed. Check your connection."));
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        setUser(user);
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="flex justify-center mb-6">
          <Logo href="/" size="xl" />
        </div>
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">{t.login}</h1>
            <LocaleSwitcher />
          </div>
          {isSupabaseEnabled && (
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="w-full min-h-[48px] mb-4 flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 touch-manipulation"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {t.continueWithGoogle}
            </button>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t.email}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t.password}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            {error && <MessageBlock type="error">{error}</MessageBlock>}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-black dark:bg-white text-white dark:text-black py-3 rounded-lg font-medium disabled:opacity-50 touch-manipulation"
            >
              {loading ? (locale === "ar" ? "جاري الدخول..." : "Signing in...") : t.login}
            </button>
          </form>
          <p className="mt-4 text-sm text-center text-gray-500">
            {t.noAccount}{" "}
            <Link href="/register" className="underline">{t.signUp}</Link>
          </p>
          {!isSupabaseEnabled && isLocalEnvironment() && (
            <p className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 text-sm text-center">
              {locale === "ar" ? "وضع محلي (بدون Firebase). استخدم حساب الأدمن:" : "Local mode (no Firebase). Use admin account:"}
              <br />
              <code className="mt-1 inline-block">{LOCAL_ADMIN_EMAIL}</code> / <code>admin</code>
            </p>
          )}
          <p className="mt-2 text-center">
            <Link href="/" className="text-sm text-gray-500 hover:underline">{t.back}</Link>
          </p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
