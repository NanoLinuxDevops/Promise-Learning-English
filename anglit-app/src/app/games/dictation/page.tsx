"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import GameWrapper from "@/components/games/GameWrapper";
import { useLanguageStore } from "@/lib/i18n/context";
import wordsData from "@/data/words.json";
import lessonsData from "@/data/lessons.json";
import type { Word, Lesson } from "@/types";
import { speak, speakSlow } from "@/lib/audio/tts";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuCheck, LuChevronsRight } from "react-icons/lu";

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

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

function DictationGameInner() {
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
    return shuffleArray(pool).slice(0, 10);
  }, [lessonId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [played, setPlayed] = useState(false);

  const currentWord = gameWords[currentIndex];

  const handlePlay = useCallback(() => {
    speak(currentWord.en);
    setPlayed(true);
  }, [currentWord]);

  const handlePlaySlow = useCallback(() => {
    speakSlow(currentWord.en);
  }, [currentWord]);

  const handleCheck = useCallback(() => {
    const correct = normalizeText(userInput) === normalizeText(currentWord.en);
    setIsCorrect(correct);
    setShowResult(true);
    if (correct) {
      playCorrect();
      setCorrectCount((c) => c + 1);
    } else {
      playWrong();
      setWrongCount((c) => c + 1);
    }
  }, [userInput, currentWord]);

  const handleNext = useCallback(() => {
    if (currentIndex < gameWords.length - 1) {
      setCurrentIndex((i) => i + 1);
      setUserInput("");
      setShowResult(false);
      setPlayed(false);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, gameWords.length]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setUserInput("");
    setShowResult(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setWrongCount(0);
    setCompleted(false);
    setPlayed(false);
  }, []);

  // Show per-letter diff
  function renderDiff(input: string, target: string) {
    const maxLen = Math.max(input.length, target.length);
    const chars = [];
    for (let i = 0; i < maxLen; i++) {
      const ic = input[i] || "";
      const tc = target[i] || "";
      if (ic.toLowerCase() === tc.toLowerCase()) {
        chars.push(
          <span key={i} className="text-green-600">
            {tc}
          </span>
        );
      } else {
        chars.push(
          <span key={i} className="text-red-600 underline">
            {tc}
          </span>
        );
      }
    }
    return chars;
  }

  return (
    <GameWrapper
      title={isHebrew() ? "הכתבה" : "Dictation"}
      gameType="dictation"
      currentItem={currentIndex + 1}
      totalItems={gameWords.length}
      correctCount={correctCount}
      wrongCount={wrongCount}
      isComplete={completed}
      onReset={handleReset}
    >
      {currentWord && (
        <div className="flex flex-col items-center gap-6 py-8 max-w-lg mx-auto">
          <p className="text-sm text-muted-foreground text-center">
            {isHebrew()
              ? "הקשיבו למילה וכתבו אותה באנגלית"
              : "Listen to the word and type it in English"}
          </p>

          {/* Hebrew hint */}
          <Badge variant="secondary" className="text-base px-4 py-2">
            💡 {currentWord.he}
          </Badge>

          {/* Play buttons */}
          <div className="flex gap-3">
            <Button
              size="lg"
              variant="default"
              className="gap-2 text-lg px-8"
              onClick={handlePlay}
            >
              <LuVolume2 className="h-5 w-5" />
              {isHebrew() ? "השמעה" : "Play"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={handlePlaySlow}
            >
              🐢 {isHebrew() ? "לאט" : "Slow"}
            </Button>
          </div>

          {/* Input */}
          {played && !showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex gap-2"
            >
              <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={isHebrew() ? "הקלידו את המילה..." : "Type the word..."}
                className="text-lg text-center"
                dir="ltr"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && userInput.trim()) {
                    handleCheck();
                  }
                }}
              />
              <Button onClick={handleCheck} disabled={!userInput.trim()}>
                <LuCheck className="h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {/* Result */}
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-4"
            >
              {isCorrect ? (
                <p className="text-xl font-bold text-green-600">
                  {isHebrew() ? "מצוין! 🎉" : "Excellent! 🎉"}
                </p>
              ) : (
                <div className="text-center">
                  <p className="text-lg font-semibold text-red-600 mb-2">
                    {isHebrew() ? "כמעט! 😅" : "Almost! 😅"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-1">
                    {isHebrew() ? "הכתבת:" : "You wrote:"}{" "}
                    <span className="font-mono">{userInput}</span>
                  </p>
                  <p className="text-lg font-mono">
                    {isHebrew() ? "תשובה נכונה: " : "Correct: "}
                    {renderDiff(userInput, currentWord.en)}
                  </p>
                </div>
              )}

              <Button onClick={handleNext} className="gap-2">
                {currentIndex < gameWords.length - 1 ? (
                  <>
                    <LuChevronsRight className="h-4 w-4" />
                    {isHebrew() ? "הבא" : "Next"}
                  </>
                ) : (
                  isHebrew() ? "סיום" : "Finish"
                )}
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameWrapper>
  );
}

export default function DictationGame() {
  return (
    <Suspense>
      <DictationGameInner />
    </Suspense>
  );
}
