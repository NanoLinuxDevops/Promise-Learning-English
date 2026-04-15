"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { translations, type TranslationKey } from "./translations";
import type { Language } from "@/types";

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  dir: () => "rtl" | "ltr";
  isHebrew: () => boolean;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: "he" as Language,
      setLanguage: (lang: Language) => {
        set({ language: lang });
        document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
        document.documentElement.lang = lang;
      },
      t: (key: TranslationKey) => {
        const lang = get().language;
        return translations[key]?.[lang] ?? key;
      },
      dir: () => (get().language === "he" ? "rtl" : "ltr"),
      isHebrew: () => get().language === "he",
    }),
    {
      name: "anglit-language",
      partialize: (state) => ({ language: state.language }),
    }
  )
);
