"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguageStore } from "@/lib/i18n/context";
import { LuTrophy, LuFlame, LuStar, LuLoader } from "react-icons/lu";

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  xp: number;
  streak: number;
  level: number;
}

const rankIcons = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { t, isHebrew } = useLanguageStore();
  const [period, setPeriod] = useState<"weekly" | "allTime">("weekly");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?period=${period}&limit=10`);
        const json = await res.json();
        if (json.success) {
          setEntries(json.data.entries);
        }
      } catch {
        setEntries([]);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [period]);

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <LuTrophy className="h-7 w-7 text-amber-500" />
          <h1 className="text-2xl md:text-3xl font-bold">
            {t("leaderboard.title")}
          </h1>
        </div>
        <p className="text-muted-foreground mb-6">
          {isHebrew()
            ? "התחרו עם לומדים אחרים"
            : "Compete with other learners"}
        </p>
      </motion.div>

      {/* Period toggle */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={period === "weekly" ? "default" : "outline"}
          size="sm"
          onClick={() => setPeriod("weekly")}
        >
          {t("leaderboard.weekly")}
        </Button>
        <Button
          variant={period === "allTime" ? "default" : "outline"}
          size="sm"
          onClick={() => setPeriod("allTime")}
        >
          {t("leaderboard.allTime")}
        </Button>
      </div>

      {/* Top 3 podium */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LuLoader className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {isHebrew()
            ? "אין עדיין משתמשים בטבלת המובילים"
            : "No users on the leaderboard yet. Be the first!"}
        </div>
      ) : (
        <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center items-end gap-3 mb-8"
      >
        {[1, 0, 2].map((podiumIdx) => {
          const entry = entries[podiumIdx];
          if (!entry) return null;
          const isFirst = podiumIdx === 0;
          return (
            <div
              key={entry.rank}
              className={`flex flex-col items-center ${
                isFirst ? "order-2" : podiumIdx === 1 ? "order-1" : "order-3"
              }`}
            >
              <span className="text-3xl mb-1">{rankIcons[podiumIdx]}</span>
              <div
                className={`rounded-full w-12 h-12 ${
                  isFirst ? "w-16 h-16" : ""
                } bg-gradient-to-br from-primary/60 to-primary flex items-center justify-center text-white font-bold text-lg mb-2`}
              >
                {entry.name[0]}
              </div>
              <p className="font-semibold text-sm">{entry.name}</p>
              <p className="text-xs text-muted-foreground">{entry.xp} XP</p>
              <div
                className={`w-20 ${
                  isFirst ? "h-24" : podiumIdx === 1 ? "h-16" : "h-12"
                } bg-gradient-to-t from-primary/20 to-primary/5 rounded-t-lg mt-2`}
              />
            </div>
          );
        })}
      </motion.div>

      {/* Full list */}
      <div className="space-y-2">
        {entries.map((entry, i) => (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
          >
            <Card
              className={
                entry.rank <= 3
                  ? "border-amber-200 bg-amber-50/50 dark:bg-amber-950/10"
                  : ""
              }
            >
              <CardContent className="p-3 flex items-center gap-4">
                <span className="w-8 text-center font-bold text-lg">
                  {entry.rank <= 3 ? rankIcons[entry.rank - 1] : `#${entry.rank}`}
                </span>

                <div className="flex-1">
                  <p className="font-semibold">{entry.name}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <LuStar className="h-3 w-3" /> {entry.xp} XP
                    </span>
                    <span className="flex items-center gap-1">
                      <LuFlame className="h-3 w-3" /> {entry.streak}
                    </span>
                  </div>
                </div>

                <Badge variant="secondary">
                  {isHebrew() ? "רמה" : "Lv."} {entry.level}
                </Badge>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
        </>
      )}
    </div>
  );
}
