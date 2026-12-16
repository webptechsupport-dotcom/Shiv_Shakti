"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DemoUser } from "@/types";
import { STORAGE_KEYS } from "@/lib/constants";

interface AuthState {
  user: DemoUser | null;
  accessToken: string | null;
  loginApi: (user: DemoUser, accessToken: string) => void;
  loginDemo: (name: string, emailOrMobile: string) => void;
  loginGuest: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      loginApi: (user, accessToken) => set({ user, accessToken }),
      loginDemo: (name, emailOrMobile) =>
        set({
          accessToken: null,
          user: {
            id: `demo-${Date.now()}`,
            name: name.trim() || "Traveller",
            emailOrMobile: emailOrMobile.trim(),
            isGuest: false,
            loggedInAt: new Date().toISOString(),
          },
        }),
      loginGuest: () =>
        set({
          accessToken: null,
          user: {
            id: "demo-guest",
            name: "Guest Presenter",
            emailOrMobile: "guest.demo@shivshaktitravels.example",
            isGuest: true,
            loggedInAt: new Date().toISOString(),
          },
        }),
      logout: () => set({ user: null, accessToken: null }),
    }),
    {
      name: STORAGE_KEYS.AUTH_SESSION,
    }
  )
);
