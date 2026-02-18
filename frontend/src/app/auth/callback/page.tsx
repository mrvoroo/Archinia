"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocaleStore } from "@/stores/locale-store";
import { useAuthStore } from "@/stores/auth-store";
import { supabase } from "@/lib/supabase";
import { getCurrentAuthUser } from "@/lib/supabase-auth";
import { Logo } from "@/components/Logo";

export default function AuthCallbackPage() {
  const router = useRouter();
  const locale = useLocaleStore((s) => s.locale);
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const [message, setMessage] = useState<string>(
    locale === "ar" ? "جاري إكمال تسجيل الدخول..." : "Completing sign in..."
  );

  useEffect(() => {
    let cancelled = false;
    async function finishAuth() {
      if (!supabase) {
        if (!cancelled) router.replace("/login");
        return;
      }
      const sb = supabase as { auth: { getSession(): Promise<{ data: { session: { user?: unknown } | null } }> } } | null;
      for (let i = 0; i < 5 && !cancelled && sb; i++) {
        const { data: { session } } = await sb.auth.getSession();
        if (cancelled) return;
        if (session?.user) {
          try {
            const user = await getCurrentAuthUser();
            if (cancelled) return;
            if (user) {
              setUser(user);
              setAuthReady(true);
              router.replace("/dashboard");
              return;
            }
          } catch {
            if (!cancelled) router.replace("/login");
          }
          return;
        }
        await new Promise((r) => setTimeout(r, 200));
      }
      if (!cancelled) {
        setMessage(locale === "ar" ? "لم يتم تسجيل الدخول. جرب مرة أخرى." : "Sign-in did not complete. Try again.");
        setTimeout(() => router.replace("/login"), 2000);
      }
    }
    const t = setTimeout(finishAuth, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router, setUser, setAuthReady, locale]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 bg-background">
      <Logo href="/" size="lg" />
      <p className="text-sm text-foreground/80">{message}</p>
      <div className="w-10 h-10 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" aria-hidden />
    </div>
  );
}
