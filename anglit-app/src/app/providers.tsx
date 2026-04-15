"use client";

import { useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import { useLanguageStore } from "@/lib/i18n/context";
import { onAuthChange } from "@/lib/auth/firebase-auth";
import { getUser } from "@/lib/db/firebase";
import { useUserStore } from "@/lib/stores/userStore";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language } = useLanguageStore();
  const { setUser } = useUserStore();

  useEffect(() => {
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  // Sync Firebase auth state → user store
  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await getUser(firebaseUser.uid);
        if (userData) {
          const d = userData as Record<string, unknown>;
          setUser({
            id: firebaseUser.uid,
            email: (d.email as string) || firebaseUser.email || "",
            name: (d.name as string) || firebaseUser.displayName || "",
            streak_count: (d.streak_count as number) || 0,
            total_xp: (d.total_xp as number) || 0,
            level: (d.level as number) || 1,
            created_at: (d.created_at as string) || new Date().toISOString(),
          });
        }
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, [setUser]);

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-4rem)] pb-20 md:pb-0">{children}</main>
    </>
  );
}
