"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguageStore } from "@/lib/i18n/context";

const gameTypes = [
  {
    href: "/games/flashcard",
    icon: "🃏",
    name_he: "כרטיסיות",
    name_en: "Flashcards",
    desc_he: "למדו מילים עם חזרה מרווחת חכמה",
    desc_en: "Learn words with smart spaced repetition",
  },
  {
    href: "/games/word-match",
    icon: "🔗",
    name_he: "התאמת מילים",
    name_en: "Word Match",
    desc_he: "התאימו מילים בעברית לאנגלית",
    desc_en: "Match Hebrew words to English",
  },
  {
    href: "/games/fill-blank",
    icon: "✏️",
    name_he: "השלמת חסר",
    name_en: "Fill in the Blank",
    desc_he: "השלימו מילים חסרות במשפטים",
    desc_en: "Complete missing words in sentences",
  },
  {
    href: "/games/dictation",
    icon: "🎧",
    name_he: "הכתבה",
    name_en: "Dictation",
    desc_he: "הקשיבו וכתבו את המילים",
    desc_en: "Listen and type the words",
  },
  {
    href: "/games/sentence-builder",
    icon: "🧩",
    name_he: "בניית משפטים",
    name_en: "Sentence Builder",
    desc_he: "סדרו מילים למשפט נכון",
    desc_en: "Arrange words into correct sentences",
  },
  {
    href: "/games/pronunciation",
    icon: "🎤",
    name_he: "הגייה",
    name_en: "Pronunciation",
    desc_he: "תרגלו הגייה עם זיהוי דיבור",
    desc_en: "Practice pronunciation with speech recognition",
  },
  {
    href: "/games/story",
    icon: "📖",
    name_he: "סיפורים",
    name_en: "Story Mode",
    desc_he: "קראו סיפורים וענו על שאלות",
    desc_en: "Read stories and answer questions",
  },
];

export default function GamesPage() {
  const { t, isHebrew } = useLanguageStore();

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          {t("games.title")}
        </h1>
        <p className="text-muted-foreground mb-6">
          {isHebrew()
            ? "בחרו משחק והתחילו ללמוד"
            : "Choose a game and start learning"}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gameTypes.map((game, i) => (
          <motion.div
            key={game.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Link href={game.href}>
              <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer">
                <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                  <span className="text-5xl">{game.icon}</span>
                  <h3 className="text-lg font-semibold">
                    {isHebrew() ? game.name_he : game.name_en}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {isHebrew() ? game.desc_he : game.desc_en}
                  </p>
                  <Button variant="default" size="sm" className="mt-2">
                    {t("common.play")}
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
