import type { Badge } from "@/types";
import badgesData from "@/data/badges.json";

const badges: Badge[] = badgesData as Badge[];

/** XP per correct answer */
export const XP_PER_CORRECT = 10;
/** Bonus XP for perfect lesson (all correct) */
export const XP_PERFECT_BONUS = 50;
/** XP for daily login */
export const XP_DAILY_LOGIN = 5;
/** Bonus XP for 7-day streak */
export const XP_STREAK_7_BONUS = 25;

/**
 * Calculate XP earned for a game session
 */
export function calculateXP(
  correctCount: number,
  totalCount: number,
  isPerfect: boolean
): number {
  let xp = correctCount * XP_PER_CORRECT;
  if (isPerfect && totalCount > 0) {
    xp += XP_PERFECT_BONUS;
  }
  return xp;
}

/**
 * Calculate level from total XP
 * Threshold: level × 200 XP
 * Level 1: 0-199, Level 2: 200-599, Level 3: 600-1199, etc.
 */
export function calculateLevel(totalXP: number): number {
  let level = 1;
  let xpNeeded = 200;
  let accumulated = 0;
  while (accumulated + xpNeeded <= totalXP && level < 50) {
    accumulated += xpNeeded;
    level++;
    xpNeeded = level * 200;
  }
  return level;
}

/**
 * Calculate XP needed for next level
 */
export function xpForNextLevel(level: number): number {
  return level * 200;
}

/**
 * Calculate progress percentage to next level
 */
export function xpProgressPercent(totalXP: number): number {
  const level = calculateLevel(totalXP);
  let accumulated = 0;
  for (let l = 1; l < level; l++) {
    accumulated += l * 200;
  }
  const currentLevelXP = totalXP - accumulated;
  const needed = xpForNextLevel(level);
  return Math.min(100, Math.round((currentLevelXP / needed) * 100));
}

/**
 * Check streak status and calculate bonus XP
 */
export function checkStreak(
  lastActiveDate: string | null,
  currentStreakCount: number
): { newStreak: number; bonusXP: number; isNewDay: boolean } {
  const today = new Date().toISOString().split("T")[0];

  if (!lastActiveDate) {
    return { newStreak: 1, bonusXP: XP_DAILY_LOGIN, isNewDay: true };
  }

  if (lastActiveDate === today) {
    return { newStreak: currentStreakCount, bonusXP: 0, isNewDay: false };
  }

  const lastDate = new Date(lastActiveDate);
  const todayDate = new Date(today);
  const diffDays = Math.floor(
    (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 1) {
    const newStreak = currentStreakCount + 1;
    let bonusXP = XP_DAILY_LOGIN;
    if (newStreak % 7 === 0) {
      bonusXP += XP_STREAK_7_BONUS;
    }
    return { newStreak, bonusXP, isNewDay: true };
  }

  // Streak broken
  return { newStreak: 1, bonusXP: XP_DAILY_LOGIN, isNewDay: true };
}

/**
 * Check which new badges the user qualifies for
 */
export function checkBadgeUnlocks(
  stats: {
    wordsLearned: number;
    streakCount: number;
    lessonsCompleted: number;
    perfectScores: number;
    totalXP: number;
    gamesPlayed: number;
  },
  earnedBadgeIds: number[]
): Badge[] {
  const newBadges: Badge[] = [];

  for (const badge of badges) {
    if (earnedBadgeIds.includes(badge.id)) continue;

    let qualifies = false;
    switch (badge.requirement_type) {
      case "words":
        qualifies = stats.wordsLearned >= badge.requirement_value;
        break;
      case "streak":
        qualifies = stats.streakCount >= badge.requirement_value;
        break;
      case "lessons":
        qualifies = stats.lessonsCompleted >= badge.requirement_value;
        break;
      case "perfect":
        qualifies = stats.perfectScores >= badge.requirement_value;
        break;
      case "xp":
        qualifies = stats.totalXP >= badge.requirement_value;
        break;
      case "games":
        qualifies = stats.gamesPlayed >= badge.requirement_value;
        break;
    }

    if (qualifies) {
      newBadges.push(badge);
    }
  }

  return newBadges;
}
