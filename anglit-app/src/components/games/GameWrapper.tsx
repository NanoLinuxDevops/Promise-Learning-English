"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLanguageStore } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { XPToast, BadgeUnlockModal, triggerConfetti } from "@/components/layout/XPToast";
import { calculateXP, checkBadgeUnlocks } from "@/lib/gamification/engine";
import { useUserStore } from "@/lib/stores/userStore";
import {
  saveProgress,
  getUserBadges,
  awardBadge,
  getLessonsCompleted,
  getWordsLearned,
} from "@/lib/db/firebase";
import { useEffect, useState, useRef } from "react";
import {
  LuArrowLeft,
  LuRotateCcw,
  LuStar,
  LuCheck,
  LuX as LuXIcon,
} from "react-icons/lu";
import Link from "next/link";
import type { Badge } from "@/types";

interface GameWrapperProps {
  title: string;
  children: React.ReactNode;
  gameType?: string;
  totalItems: number;
  currentItem: number;
  correctCount: number;
  wrongCount: number;
  isComplete: boolean;
  onReset: () => void;
  lessonId?: number;
}

export default function GameWrapper({
  title,
  children,
  gameType,
  totalItems,
  currentItem,
  correctCount,
  wrongCount,
  isComplete,
  onReset,
  lessonId,
}: GameWrapperProps) {
  const { t } = useLanguageStore();
  const { user, addXP } = useUserStore();
  const [showXP, setShowXP] = useState(false);
  const [earnedXP, setEarnedXP] = useState(0);
  const [showBadge, setShowBadge] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<Badge | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (isComplete && !completedRef.current) {
      completedRef.current = true;
      const isPerfect = correctCount === totalItems;
      const xp = calculateXP(correctCount, totalItems, isPerfect);
      setEarnedXP(xp);
      setShowXP(true);
      triggerConfetti();

      // Save progress to Firebase
      if (user?.id) {
        const score = totalItems > 0 ? Math.round((correctCount / totalItems) * 100) : 0;

        // 1. Save game progress
        saveProgress(user.id, {
          lessonId: lessonId,
          gameType: gameType || "unknown",
          score,
          xpEarned: xp,
        }).catch(() => {});

        // 2. Add XP to user (syncs to Firebase via store)
        addXP(xp);

        // 3. Check for new badge unlocks
        (async () => {
          try {
            const [earnedIds, lessonsCount, wordsCount] = await Promise.all([
              getUserBadges(user.id),
              getLessonsCompleted(user.id),
              getWordsLearned(user.id),
            ]);

            const newBadges = checkBadgeUnlocks(
              {
                wordsLearned: wordsCount,
                streakCount: user.streak_count,
                lessonsCompleted: lessonsCount,
                perfectScores: isPerfect ? 1 : 0,
                totalXP: user.total_xp + xp,
                gamesPlayed: 1,
              },
              earnedIds
            );

            for (const badge of newBadges) {
              await awardBadge(user.id, badge.id);
            }

            if (newBadges.length > 0) {
              setUnlockedBadge(newBadges[0]);
              setShowBadge(true);
            }
          } catch {
            // Badge check failed silently
          }
        })();
      }
    }
    if (!isComplete) {
      completedRef.current = false;
    }
  }, [isComplete, correctCount, totalItems, user, addXP, gameType, lessonId]);

  const progress = Math.round((currentItem / totalItems) * 100);

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Game Header */}
      <div className="sticky top-16 z-30 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Link href={lessonId ? `/lessons/${lessonId}` : "/games"}>
                <Button variant="ghost" size="icon">
                  <LuArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <h2 className="font-semibold">{title}</h2>
            </div>
            {!isComplete && (
              <span className="text-sm text-muted-foreground">
                {currentItem} / {totalItems}
              </span>
            )}
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Game Content */}
      <AnimatePresence mode="wait">
        {!isComplete ? (
          <motion.div
            key={currentItem}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="container mx-auto px-4 py-6"
          >
            {children}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="container mx-auto px-4 py-12"
          >
            <div className="max-w-md mx-auto text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="text-6xl"
              >
                {correctCount === totalItems ? "🎉" : "👏"}
              </motion.div>

              <h2 className="text-2xl font-bold">
                {correctCount === totalItems
                  ? t("xp.perfect")
                  : `${t("games.score")}: ${correctCount}/${totalItems}`}
              </h2>

              <div className="flex items-center justify-center gap-2 text-xl font-bold text-primary">
                <LuStar className="h-6 w-6" />
                <span>+{earnedXP} XP</span>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-success/10">
                  <div className="flex items-center justify-center gap-1 text-success">
                    <LuCheck className="h-5 w-5" />
                    <span className="text-xl font-bold">{correctCount}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{t("games.correct")}</p>
                </div>
                <div className="p-4 rounded-lg bg-destructive/10">
                  <div className="flex items-center justify-center gap-1 text-destructive">
                    <LuXIcon className="h-5 w-5" />
                    <span className="text-xl font-bold">{wrongCount}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{t("games.wrong")}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <Button onClick={onReset} className="gap-2">
                  <LuRotateCcw className="h-4 w-4" />
                  {t("games.playAgain")}
                </Button>
                <Link href={lessonId ? `/lessons/${lessonId}` : "/games"}>
                  <Button variant="outline" className="w-full">
                    {t("games.finish")}
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP Toast */}
      <XPToast xp={earnedXP} show={showXP} onDone={() => setShowXP(false)} />

      {/* Badge Modal */}
      <BadgeUnlockModal
        badge={unlockedBadge}
        show={showBadge}
        onClose={() => {
          setShowBadge(false);
          setUnlockedBadge(null);
        }}
      />
    </div>
  );
}
