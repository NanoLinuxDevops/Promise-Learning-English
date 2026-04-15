"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import GameWrapper from "@/components/games/GameWrapper";
import { useLanguageStore } from "@/lib/i18n/context";
import wordsData from "@/data/words.json";
import lessonsData from "@/data/lessons.json";
import type { Word, Lesson } from "@/types";
import { playCorrect, playWrong } from "@/lib/audio/sfx";

const words = wordsData as Word[];
const lessons = lessonsData as Lesson[];

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface MatchCard {
  id: string;
  text: string;
  wordId: number;
  lang: "he" | "en";
  matched: boolean;
}

function WordMatchGameInner() {
  const searchParams = useSearchParams();
  const { isHebrew } = useLanguageStore();
  const lessonId = searchParams.get("lesson");

  const gameWords = useMemo(() => {
    let pool: Word[];
    if (lessonId) {
      const lesson = lessons.find((l) => l.id === Number(lessonId));
      pool = lesson ? words.filter((w) => lesson.word_ids.includes(w.id)) : words;
    } else {
      pool = words;
    }
    return shuffleArray(pool).slice(0, 6);
  }, [lessonId]);

  const cards = useMemo(() => {
    const heCards: MatchCard[] = gameWords.map((w) => ({
      id: `he-${w.id}`,
      text: w.he,
      wordId: w.id,
      lang: "he",
      matched: false,
    }));
    const enCards: MatchCard[] = gameWords.map((w) => ({
      id: `en-${w.id}`,
      text: w.en,
      wordId: w.id,
      lang: "en",
      matched: false,
    }));
    return shuffleArray([...heCards, ...enCards]);
  }, [gameWords]);

  const [gameCards, setGameCards] = useState<MatchCard[]>(cards);
  const [selected, setSelected] = useState<MatchCard | null>(null);
  const [matchedCount, setMatchedCount] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleCardClick = useCallback(
    (card: MatchCard) => {
      if (card.matched || card.id === selected?.id) return;

      if (!selected) {
        setSelected(card);
        return;
      }

      // Already selected one, now check if match
      if (selected.wordId === card.wordId && selected.lang !== card.lang) {
        // Match!
        playCorrect();
        setGameCards((prev) =>
          prev.map((c) =>
            c.wordId === card.wordId ? { ...c, matched: true } : c
          )
        );
        setMatchedCount((c) => c + 1);
        setSelected(null);

        if (matchedCount + 1 === gameWords.length) {
          setTimeout(() => setCompleted(true), 500);
        }
      } else {
        // Wrong
        playWrong();
        setWrongAttempts((w) => w + 1);
        setShakeId(card.id);
        setTimeout(() => {
          setShakeId(null);
          setSelected(null);
        }, 600);
      }
    },
    [selected, matchedCount, gameWords.length]
  );

  const handleReset = useCallback(() => {
    setGameCards(shuffleArray(cards));
    setSelected(null);
    setMatchedCount(0);
    setWrongAttempts(0);
    setShakeId(null);
    setCompleted(false);
  }, [cards]);

  return (
    <GameWrapper
      title={isHebrew() ? "התאמת מילים" : "Word Match"}
      gameType="word-match"
      currentItem={matchedCount}
      totalItems={gameWords.length}
      correctCount={matchedCount}
      wrongCount={wrongAttempts}
      isComplete={completed}
      onReset={handleReset}
    >
      <div className="py-6">
        <p className="text-center text-sm text-muted-foreground mb-6">
          {isHebrew()
            ? "התאימו את המילים בעברית עם התרגום באנגלית"
            : "Match Hebrew words with their English translation"}
        </p>

        <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-w-lg mx-auto">
          {gameCards.map((card) => (
            <motion.div
              key={card.id}
              animate={
                shakeId === card.id
                  ? { x: [0, -5, 5, -5, 5, 0] }
                  : {}
              }
              transition={{ duration: 0.4 }}
            >
              <Card
                className={`cursor-pointer transition-all ${
                  card.matched
                    ? "bg-green-100 dark:bg-green-900/30 border-green-400"
                    : selected?.id === card.id
                    ? "ring-2 ring-primary shadow-md"
                    : "hover:shadow-md"
                }`}
                onClick={() => handleCardClick(card)}
              >
                <CardContent className="p-3 md:p-4 flex items-center justify-center min-h-[60px]">
                  <span
                    className={`text-center font-medium ${
                      card.matched ? "text-green-700 dark:text-green-300" : ""
                    } ${card.lang === "he" ? "text-lg" : "text-sm md:text-base"}`}
                  >
                    {card.matched ? "✓ " : ""}
                    {card.text}
                  </span>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </GameWrapper>
  );
}

export default function WordMatchGame() {
  return (
    <Suspense>
      <WordMatchGameInner />
    </Suspense>
  );
}
