"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useLanguageStore } from "@/lib/i18n/context";
import { useUserStore } from "@/lib/stores/userStore";
import { signOut } from "@/lib/auth/firebase-auth";
import { Button } from "@/components/ui/button";
import {
  LuLayoutDashboard,
  LuBookOpen,
  LuGamepad2,
  LuTrophy,
  LuUser,
  LuMenu,
  LuX,
  LuFlame,
  LuStar,
  LuLogOut,
} from "react-icons/lu";
import { useState } from "react";

const navLinks = [
  { href: "/dashboard", labelKey: "nav.dashboard" as const, icon: LuLayoutDashboard },
  { href: "/lessons", labelKey: "nav.lessons" as const, icon: LuBookOpen },
  { href: "/games/flashcard", labelKey: "nav.games" as const, icon: LuGamepad2 },
  { href: "/leaderboard", labelKey: "nav.leaderboard" as const, icon: LuTrophy },
  { href: "/profile", labelKey: "nav.profile" as const, icon: LuUser },
];

export default function Navbar() {
  const { t, language, setLanguage, isHebrew } = useLanguageStore();
  const { user, setUser } = useUserStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === "he" ? "en" : "he");
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.push("/");
  };

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary">
              {isHebrew() ? "אנגליט" : "AnglitApp"}
            </span>
            <span className="text-xl">📚</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="gap-2"
                  >
                    <link.icon className="h-4 w-4" />
                    {t(link.labelKey)}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Right side: XP, Streak, Language toggle */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1 text-amber-500">
                  <LuFlame className="h-4 w-4" />
                  <span className="font-semibold">{user.streak_count}</span>
                </div>
                <div className="flex items-center gap-1 text-primary">
                  <LuStar className="h-4 w-4" />
                  <span className="font-semibold">{user.total_xp} XP</span>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className="gap-2 text-xs"
            >
              {language === "he" ? "🇺🇸 EN" : "🇮🇱 עב"}
            </Button>

            {!user ? (
              <Link href="/auth">
                <Button size="sm">{t("nav.signIn")}</Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/profile">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {user.name?.charAt(0) || "U"}
                  </div>
                </Link>
                <Button variant="ghost" size="icon" onClick={handleSignOut} title={isHebrew() ? "התנתקות" : "Sign out"}>
                  <LuLogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <LuX className="h-5 w-5" />
            ) : (
              <LuMenu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed inset-0 z-40 bg-background pt-16 md:hidden"
        >
          <div className="flex flex-col p-4 gap-2">
            {user && (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted mb-4">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-lg font-semibold text-primary">
                  {user.name?.charAt(0) || "U"}
                </div>
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <LuFlame className="h-3 w-3 text-amber-500" />
                      {user.streak_count}
                    </span>
                    <span className="flex items-center gap-1">
                      <LuStar className="h-3 w-3 text-primary" />
                      {user.total_xp} XP
                    </span>
                  </div>
                </div>
              </div>
            )}

            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-3 h-12 text-base"
                  >
                    <link.icon className="h-5 w-5" />
                    {t(link.labelKey)}
                  </Button>
                </Link>
              );
            })}

            <div className="border-t my-4" />

            <Button
              variant="outline"
              onClick={toggleLanguage}
              className="gap-2 h-12 text-base"
            >
              {language === "he" ? "🇺🇸 English" : "🇮🇱 עברית"}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background md:hidden">
        <div className="flex items-center justify-around h-16">
          {navLinks.slice(0, 5).map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 text-xs ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                <link.icon className="h-5 w-5" />
                <span>{t(link.labelKey)}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
