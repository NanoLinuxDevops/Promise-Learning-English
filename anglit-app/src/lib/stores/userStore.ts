"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile } from "@/types";
import { updateUserXP, updateUserStreak } from "@/lib/db/firebase";
import { calculateLevel } from "@/lib/gamification/engine";

interface UserStore {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  addXP: (amount: number) => void;
  setStreak: (count: number) => void;
  setLevel: (level: number) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,

      setUser: (user) => set({ user }),

      addXP: (amount) => {
        const { user } = get();
        if (!user) return;
        const newXP = user.total_xp + amount;
        const newLevel = calculateLevel(newXP);
        set({ user: { ...user, total_xp: newXP, level: newLevel } });
        updateUserXP(user.id, amount, newLevel).catch(() => {});
      },

      setStreak: (count) => {
        const { user } = get();
        if (!user) return;
        set({ user: { ...user, streak_count: count } });
        updateUserStreak(user.id, count).catch(() => {});
      },

      setLevel: (level) => {
        const { user } = get();
        if (!user) return;
        set({ user: { ...user, level } });
      },
    }),
    {
      name: "anglit-user",
      partialize: (state) => ({ user: state.user }),
    }
  )
);
