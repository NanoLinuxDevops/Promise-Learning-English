"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguageStore } from "@/lib/i18n/context";
import lessonsData from "@/data/lessons.json";
import type { Lesson } from "@/types";
import { LuBookOpen, LuStar } from "react-icons/lu";
import { useState } from "react";

const lessons = lessonsData as Lesson[];

const levelColors: Record<string, string> = {
  A1: "bg-green-500",
  A2: "bg-blue-500",
  B1: "bg-purple-500",
  B2: "bg-amber-500",
  C1: "bg-red-500",
};

const moduleIcons: Record<string, string> = {
  flashcard: "🃏",
  "word-match": "🔗",
  "fill-blank": "✏️",
  dictation: "🎧",
  "sentence-builder": "🧩",
  pronunciation: "🎤",
  story: "📖",
};

export default function LessonsPage() {
  const { t, isHebrew } = useLanguageStore();
  const [selectedLevel, setSelectedLevel] = useState<string>("all");

  const levels = ["all", "A1", "A2", "B1", "B2", "C1"];
  const filteredLessons =
    selectedLevel === "all"
      ? lessons
      : lessons.filter((l) => l.level === selectedLevel);

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          {t("lessons.title")}
        </h1>
        <p className="text-muted-foreground mb-6">
          {isHebrew()
            ? "בחרו שיעור והתחילו ללמוד"
            : "Choose a lesson and start learning"}
        </p>
      </motion.div>

      {/* Level filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {levels.map((level) => (
          <Button
            key={level}
            variant={selectedLevel === level ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLevel(level)}
          >
            {level === "all" ? t("lessons.allLevels") : level}
          </Button>
        ))}
      </div>

      {/* Lessons Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLessons.map((lesson, i) => (
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Link href={`/lessons/${lesson.id}`}>
              <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <Badge className={`${levelColors[lesson.level]} text-white`}>
                      {lesson.level}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <LuStar className="h-3 w-3" />
                      <span>{lesson.xp_reward} XP</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold mb-1">
                    {isHebrew() ? lesson.title_he : lesson.title_en}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {isHebrew() ? lesson.description_he : lesson.description_en}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {lesson.modules.map((mod) => (
                      <span
                        key={mod}
                        className="text-lg"
                        title={mod}
                      >
                        {moduleIcons[mod] || "📝"}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {lesson.word_ids.length} {isHebrew() ? "מילים" : "words"}
                    </span>
                    <Button size="sm" variant="default" className="gap-1">
                      <LuBookOpen className="h-3 w-3" />
                      {t("lessons.start")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
