"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthUser } from "@/lib/supabase-auth";
import { useLocaleStore } from "@/stores/locale-store";
import { useTranslations } from "@/lib/i18n";
import { isSupabaseEnabled, signUpWithEmail, signInWithGoogle } from "@/lib/supabase-auth";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const locale = useLocaleStore((s) => s.locale);
  const t = useTranslations(locale);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await signUpWithEmail(email, password, username || undefined) as AuthUser;
      setUser(user);
      setAuthReady(true);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      if (msg === "EMAIL_ALREADY_REGISTERED") {
        setError(locale === "ar" ? "هذا البريد مسجّل مسبقاً. جرّب تسجيل الدخول." : "This email is already registered. Please sign in.");
        return;
      }
      setError(msg);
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
            <h1 className="text-2xl font-bold">{t.createAccount}</h1>
            <LocaleSwitcher />
          </div>
          {isSupabaseEnabled && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full min-h-[48px] mb-2 flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 touch-manipulation"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {t.continueWithGoogle}
              </button>
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4">
                {locale === "ar" ? "يُنشئ حساباً جديداً أو يسجّل الدخول إن كان لديك حساب." : "Creates a new account or signs you in if you already have one."}
              </p>
            </>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {t.usernameForPortfolio}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  locale === "ar" ? "مثال: john-doe" : "e.g. john-doe"
                }
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {t.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent"
              />
            </div>
            {error && (
              <p className="text-sm text-red-500">
                {error}
                {error.includes("already registered") || error.includes("مسجّل مسبقاً") ? (
                  <Link href="/login" className="block mt-1 underline font-medium">{t.signIn}</Link>
                ) : null}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-black dark:bg-white text-white dark:text-black py-3 rounded-lg font-medium disabled:opacity-50 touch-manipulation"
            >
              {loading ? t.creatingAccount : t.signUp}
            </button>
          </form>
          <p className="mt-4 text-sm text-center text-gray-500">
            {t.alreadyHaveAccount}{" "}
            <Link href="/login" className="underline">
              {t.signIn}
            </Link>
          </p>
          <p className="mt-2 text-center">
            <Link href="/" className="text-sm text-gray-500 hover:underline">
              {t.back}
            </Link>
          </p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
