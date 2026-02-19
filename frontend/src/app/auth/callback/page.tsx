"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocaleStore } from "@/stores/locale-store";
import { useAuthStore } from "@/stores/auth-store";
import { getCurrentAuthUser, isSupabaseEnabled } from "@/lib/supabase-auth";
import { Logo } from "@/components/Logo";
import { MessageBlock } from "@/components/MessageBlock";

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
      if (isSupabaseEnabled) {
        for (let i = 0; i < 10 && !cancelled; i++) {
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
            return;
          }
          await new Promise((r) => setTimeout(r, 300));
        }
        if (!cancelled) {
          setMessage(locale === "ar" ? "لم يتم تسجيل الدخول. جرب مرة أخرى." : "Sign-in did not complete. Try again.");
          setTimeout(() => router.replace("/login"), 2000);
        }
        return;
      }
      if (!cancelled) router.replace("/login");
    }
    const t = setTimeout(finishAuth, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router, setUser, setAuthReady, locale]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 bg-background">
      <Logo href="/" size="lg" />
      {message.includes("لم يتم") || message.includes("did not complete") ? (
        <MessageBlock type="error">{message}</MessageBlock>
      ) : (
        <p className="text-sm text-foreground/80">{message}</p>
      )}
      <div className="w-10 h-10 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" aria-hidden />
    </div>
  );
}
