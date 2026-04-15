"use client";

import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguageStore } from "@/lib/i18n/context";
import lessonsData from "@/data/lessons.json";
import wordsData from "@/data/words.json";
import type { Lesson, Word } from "@/types";
import { LuArrowLeft, LuStar, LuVolume2, LuPlay } from "react-icons/lu";
import { speak } from "@/lib/audio/tts";

const lessons = lessonsData as Lesson[];
const words = wordsData as Word[];

const moduleInfo: Record<string, { icon: string; name_he: string; name_en: string; href: string }> = {
  flashcard: { icon: "🃏", name_he: "כרטיסיות", name_en: "Flashcards", href: "/games/flashcard" },
  "word-match": { icon: "🔗", name_he: "התאמת מילים", name_en: "Word Match", href: "/games/word-match" },
  "fill-blank": { icon: "✏️", name_he: "השלמת חסר", name_en: "Fill in the Blank", href: "/games/fill-blank" },
  dictation: { icon: "🎧", name_he: "הכתבה", name_en: "Dictation", href: "/games/dictation" },
  "sentence-builder": { icon: "🧩", name_he: "בניית משפטים", name_en: "Sentence Builder", href: "/games/sentence-builder" },
  pronunciation: { icon: "🎤", name_he: "הגייה", name_en: "Pronunciation", href: "/games/pronunciation" },
  story: { icon: "📖", name_he: "סיפורים", name_en: "Story Mode", href: "/games/story" },
};

export default function LessonDetailPage() {
  const params = useParams();
  const { t, isHebrew } = useLanguageStore();
  const lessonId = Number(params.id);
  const lesson = lessons.find((l) => l.id === lessonId);

  if (!lesson) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-xl">{isHebrew() ? "שיעור לא נמצא" : "Lesson not found"}</p>
        <Link href="/lessons">
          <Button className="mt-4">{t("common.back")}</Button>
        </Link>
      </div>
    );
  }

  const lessonWords = words.filter((w) => lesson.word_ids.includes(w.id));

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <Link href="/lessons">
          <Button variant="ghost" size="sm" className="gap-2 mb-4">
            <LuArrowLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <Badge className="mb-2">{lesson.level}</Badge>
            <h1 className="text-2xl md:text-3xl font-bold">
              {isHebrew() ? lesson.title_he : lesson.title_en}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isHebrew() ? lesson.description_he : lesson.description_en}
            </p>
          </div>
          <div className="flex items-center gap-1 text-primary">
            <LuStar className="h-5 w-5" />
            <span className="font-bold">{lesson.xp_reward} XP</span>
          </div>
        </div>
      </motion.div>

      {/* Game Modules */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <h2 className="text-lg font-semibold mb-4">{t("lessons.modules")}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {lesson.modules.map((mod, i) => {
            const info = moduleInfo[mod];
            if (!info) return null;
            return (
              <motion.div
                key={mod}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05 }}
              >
                <Link href={`${info.href}?lesson=${lesson.id}`}>
                  <Card className="hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer h-full">
                    <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                      <span className="text-3xl">{info.icon}</span>
                      <span className="text-sm font-medium">
                        {isHebrew() ? info.name_he : info.name_en}
                      </span>
                      <Button size="sm" variant="outline" className="gap-1 mt-1">
                        <LuPlay className="h-3 w-3" />
                        {t("lessons.start")}
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Word List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold mb-4">
          {isHebrew() ? "מילים בשיעור" : "Words in this lesson"} ({lessonWords.length})
        </h2>
        <div className="grid gap-2">
          {lessonWords.map((word) => (
            <Card key={word.id}>
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-lg font-semibold min-w-[80px]">
                    {word.he}
                  </span>
                  <span className="text-muted-foreground">—</span>
                  <div>
                    <span className="font-medium">{word.en}</span>
                    <span className="text-xs text-muted-foreground ms-2">
                      {word.phonetic}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => speak(word.en)}
                >
                  <LuVolume2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
