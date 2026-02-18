'use client';

import { useEffect } from 'react';
import { subscribeToAuth, isSupabaseEnabled } from '@/lib/supabase-auth';
import { useAuthStore } from '@/stores/auth-store';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);

  useEffect(() => {
    if (!isSupabaseEnabled) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = subscribeToAuth((user) => {
      setAuthReady(true);
      setUser(user);
    });
    return () => unsubscribe();
  }, [setUser, setAuthReady]);

  return <>{children}</>;
}
