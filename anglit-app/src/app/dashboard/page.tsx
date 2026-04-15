"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProgressRing from "@/components/layout/ProgressRing";
import { useLanguageStore } from "@/lib/i18n/context";
import { useUserStore } from "@/lib/stores/userStore";
import { xpForNextLevel, xpProgressPercent, calculateLevel } from "@/lib/gamification/engine";
import {
  LuFlame,
  LuStar,
  LuBookOpen,
  LuBrain,
  LuGamepad2,
  LuTrophy,
} from "react-icons/lu";
import { useEffect } from "react";

export default function DashboardPage() {
  const { t, isHebrew } = useLanguageStore();
  const { user } = useUserStore();

  // Redirect to home if not logged in
  useEffect(() => {
    if (!user) {
      window.location.href = "/";
    }
  }, [user]);

  const progress = user ? xpProgressPercent(user.total_xp) : 0;
  const nextLevelXP = user ? xpForNextLevel(user.level) : 200;
  const currentLevel = user ? calculateLevel(user.total_xp) : 1;

  const quickActions = [
    {
      href: "/games/flashcard",
      icon: LuBrain,
      label: isHebrew() ? "כרטיסיות" : "Flashcards",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      href: "/games/word-match",
      icon: LuGamepad2,
      label: isHebrew() ? "התאמת מילים" : "Word Match",
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      href: "/lessons",
      icon: LuBookOpen,
      label: isHebrew() ? "שיעורים" : "Lessons",
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      href: "/leaderboard",
      icon: LuTrophy,
      label: isHebrew() ? "טבלת מובילים" : "Leaderboard",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl md:text-3xl font-bold">
          {t("dashboard.welcome")}, {user?.name || ""}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {isHebrew() ? "בואו נמשיך ללמוד אנגלית" : "Let's continue learning English"}
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Progress Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="h-full">
            <CardContent className="p-6 flex flex-col items-center">
              <ProgressRing progress={progress} size={140} strokeWidth={10}>
                <div className="text-center">
                  <p className="text-2xl font-bold">{currentLevel}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.level")}</p>
                </div>
              </ProgressRing>
              <p className="mt-4 text-sm text-muted-foreground">
                {t("dashboard.nextLevel")}: {nextLevelXP} XP
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-2"
        >
          <div className="grid grid-cols-2 gap-4 h-full">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <LuStar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user?.total_xp || 0}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.totalXP")}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <LuFlame className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user?.streak_count || 0}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("dashboard.streak")} ({t("dashboard.days")})
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="col-span-2">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3">
                  {isHebrew() ? "רצף שבועי" : "Weekly Streak"}
                </h3>
                <div className="flex justify-between">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                          i < (user?.streak_count || 0) % 7
                            ? "bg-amber-500 text-white"
                            : "bg-muted"
                        }`}
                      >
                        {i < (user?.streak_count || 0) % 7 ? "🔥" : day}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8"
      >
        <h2 className="text-xl font-semibold mb-4">
          {t("dashboard.continueLearning")}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <Link key={i} href={action.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4 flex flex-col items-center gap-3 text-center">
                  <div className={`p-3 rounded-xl ${action.bg}`}>
                    <action.icon className={`h-6 w-6 ${action.color}`} />
                  </div>
                  <span className="text-sm font-medium">{action.label}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Recent Progress placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {isHebrew() ? "המלצות ללמידה" : "Learning Suggestions"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href="/lessons" className="block">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                  <span className="text-2xl">📖</span>
                  <div className="flex-1">
                    <p className="font-medium">
                      {isHebrew() ? "התחילו עם ברכות ויסודות" : "Start with Greetings & Basics"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isHebrew() ? "שיעור 1 • A1" : "Lesson 1 • A1"}
                    </p>
                  </div>
                  <Badge>100 XP</Badge>
                </div>
              </Link>
              <Link href="/games/flashcard" className="block">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                  <span className="text-2xl">🃏</span>
                  <div className="flex-1">
                    <p className="font-medium">
                      {isHebrew() ? "תרגלו כרטיסיות" : "Practice Flashcards"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isHebrew() ? "חזרה מרווחת חכמה" : "Smart spaced repetition"}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {isHebrew() ? "מומלץ" : "Suggested"}
                  </Badge>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
