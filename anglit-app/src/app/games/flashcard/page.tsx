"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import GameWrapper from "@/components/games/GameWrapper";
import { useLanguageStore } from "@/lib/i18n/context";
import wordsData from "@/data/words.json";
import lessonsData from "@/data/lessons.json";
import type { Word, Lesson, SM2Quality } from "@/types";
import { speak } from "@/lib/audio/tts";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuCheck, LuX, LuMinus } from "react-icons/lu";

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

function FlashcardGameInner() {
  const searchParams = useSearchParams();
  const { isHebrew } = useLanguageStore();
  const lessonId = searchParams.get("lesson");

  const gameWords = useMemo(() => {
    if (lessonId) {
      const lesson = lessons.find((l) => l.id === Number(lessonId));
      if (lesson) {
        return shuffleArray(words.filter((w) => lesson.word_ids.includes(w.id)));
      }
    }
    return shuffleArray(words).slice(0, 10);
  }, [lessonId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  const currentWord = gameWords[currentIndex];

  const handleFlip = useCallback(() => {
    setIsFlipped((f) => !f);
  }, []);

  const handleRate = useCallback((quality: SM2Quality) => {
    const isCorrect = quality >= 3;
    if (isCorrect) {
      playCorrect();
      setCorrectCount((c) => c + 1);
    } else {
      playWrong();
    }
    setTotalAnswered((t) => t + 1);

    if (currentIndex < gameWords.length - 1) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, gameWords.length]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setCompleted(false);
    setCorrectCount(0);
    setTotalAnswered(0);
  }, []);

  return (
    <GameWrapper
      title={isHebrew() ? "כרטיסיות" : "Flashcards"}
      gameType="flashcard"
      currentItem={currentIndex + 1}
      totalItems={gameWords.length}
      correctCount={correctCount}
      wrongCount={totalAnswered - correctCount}
      isComplete={completed}
      onReset={handleReset}
    >
      {currentWord && (
        <div className="flex flex-col items-center gap-6 py-8">
          <p className="text-sm text-muted-foreground">
            {isHebrew() ? "לחצו על הכרטיס לחשיפה" : "Tap the card to reveal"}
          </p>

          {/* Flip Card */}
          <div
            className="flip-card w-[280px] h-[360px] md:w-[320px] md:h-[400px] cursor-pointer"
            onClick={handleFlip}
          >
            <motion.div
              className="flip-card-inner"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Front - Hebrew */}
              <div className="flip-card-front absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/80 to-primary shadow-xl flex flex-col items-center justify-center p-6 text-white">
                <p className="text-xl mb-2 opacity-80">
                  {isHebrew() ? "עברית" : "Hebrew"}
                </p>
                <p className="text-4xl font-bold mb-4">{currentWord.he}</p>
                <p className="text-sm opacity-70 italic">{currentWord.phonetic}</p>
                <div className="mt-6 text-sm opacity-60">
                  {isHebrew() ? "לחצו להפיכה ←" : "← Tap to flip"}
                </div>
              </div>

              {/* Back - English */}
              <div
                className="flip-card-back absolute inset-0 rounded-2xl bg-gradient-to-br from-green-500/80 to-green-600 shadow-xl flex flex-col items-center justify-center p-6 text-white"
                style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}
              >
                <p className="text-xl mb-2 opacity-80">English</p>
                <p className="text-4xl font-bold mb-2">{currentWord.en}</p>
                <p className="text-sm opacity-70 mb-1">{currentWord.ipa}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-white/80 gap-2 mt-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(currentWord.en);
                  }}
                >
                  <LuVolume2 className="h-4 w-4" />
                  {isHebrew() ? "השמעה" : "Listen"}
                </Button>
                <p className="text-xs mt-3 opacity-60 text-center">
                  &ldquo;{currentWord.example_en}&rdquo;
                </p>
              </div>
            </motion.div>
          </div>

          {/* Rating buttons - only shown when flipped */}
          <AnimatePresence>
            {isFlipped && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex gap-3"
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 border-red-300 text-red-600 hover:bg-red-50"
                  onClick={() => handleRate(1)}
                >
                  <LuX className="h-4 w-4" />
                  {isHebrew() ? "שוב" : "Again"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 border-amber-300 text-amber-600 hover:bg-amber-50"
                  onClick={() => handleRate(3)}
                >
                  <LuMinus className="h-4 w-4" />
                  {isHebrew() ? "קשה" : "Hard"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 border-green-300 text-green-600 hover:bg-green-50"
                  onClick={() => handleRate(5)}
                >
                  <LuCheck className="h-4 w-4" />
                  {isHebrew() ? "קל" : "Easy"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </GameWrapper>
  );
}

export default function FlashcardGame() {
  return (
    <Suspense>
      <FlashcardGameInner />
    </Suspense>
  );
}
