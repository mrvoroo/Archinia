'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/lib/supabase-auth';

type AuthState = {
  user: AuthUser | null;
  authReady: boolean;
  setUser: (user: AuthUser | null) => void;
  setAuthReady: (v: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      authReady: false,
      setUser: (user) => set({ user }),
      setAuthReady: (v) => set({ authReady: v }),
      logout: () => set({ user: null }),
    }),
    { name: 'auth', partialize: (s) => ({ user: s.user }) }
  )
);
