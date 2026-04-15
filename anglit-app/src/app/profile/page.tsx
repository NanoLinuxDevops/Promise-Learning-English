"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProgressRing from "@/components/layout/ProgressRing";
import { useLanguageStore } from "@/lib/i18n/context";
import { useUserStore } from "@/lib/stores/userStore";
import { xpProgressPercent, calculateLevel } from "@/lib/gamification/engine";
import { getUserBadges, getLessonsCompleted, getWordsLearned } from "@/lib/db/firebase";
import badgesData from "@/data/badges.json";
import { LuStar, LuBookOpen, LuAward } from "react-icons/lu";

interface BadgeDef {
  id: number;
  name_en: string;
  name_he: string;
  description_en: string;
  description_he: string;
  icon: string;
  requirement_type: string;
  requirement_value: number;
}

const allBadges = badgesData as BadgeDef[];

export default function ProfilePage() {
  const { t, isHebrew } = useLanguageStore();
  const { user } = useUserStore();

  const level = user ? calculateLevel(user.total_xp) : 1;
  const progress = user ? xpProgressPercent(user.total_xp) : 0;

  const [earnedBadgeIds, setEarnedBadgeIds] = useState<number[]>([]);
  const [lessonsCompleted, setLessonsCompleted] = useState(0);
  const [wordsLearned, setWordsLearned] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    getUserBadges(user.id).then(setEarnedBadgeIds);
    getLessonsCompleted(user.id).then(setLessonsCompleted);
    getWordsLearned(user.id).then(setWordsLearned);
  }, [user?.id]);

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl md:text-3xl font-bold mb-6">
          {t("profile.title")}
        </h1>
      </motion.div>

      {/* User card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="mb-6">
          <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
            <ProgressRing progress={progress} size={100} strokeWidth={8}>
              <div className="text-center">
                <p className="text-lg font-bold">{level}</p>
                <p className="text-[10px] text-muted-foreground">
                  {isHebrew() ? "רמה" : "Level"}
                </p>
              </div>
            </ProgressRing>

            <div className="flex-1 text-center md:text-start">
              <h2 className="text-xl font-bold">
                {user?.name || (isHebrew() ? "משתמש חדש" : "New User")}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email || ""}</p>

              <div className="flex gap-4 mt-4 justify-center md:justify-start">
                <div className="text-center">
                  <p className="text-xl font-bold text-primary">
                    {user?.total_xp || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-amber-500">
                    {user?.streak_count || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isHebrew() ? "ימי רצף" : "Day Streak"}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-green-500">
                    {earnedBadgeIds.length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isHebrew() ? "תגים" : "Badges"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-3 mb-6"
      >
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <LuBookOpen className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-lg font-bold">{lessonsCompleted}</p>
              <p className="text-xs text-muted-foreground">
                {isHebrew() ? "שיעורים שהושלמו" : "Lessons Completed"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <LuStar className="h-5 w-5 text-purple-500" />
            <div>
              <p className="text-lg font-bold">{wordsLearned}</p>
              <p className="text-xs text-muted-foreground">
                {isHebrew() ? "מילים שנלמדו" : "Words Learned"}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LuAward className="h-5 w-5" />
              {t("profile.badges")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
              {allBadges.map((badge) => {
                const earned = earnedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                      earned
                        ? "bg-amber-50 dark:bg-amber-950/20"
                        : "opacity-40 grayscale"
                    }`}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <span className="text-xs font-medium text-center">
                      {isHebrew() ? badge.name_he : badge.name_en}
                    </span>
                    {earned && (
                      <Badge variant="default" className="text-[10px] px-1.5 py-0">
                        ✓
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
