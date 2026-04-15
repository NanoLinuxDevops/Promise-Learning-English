"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import GameWrapper from "@/components/games/GameWrapper";
import { useLanguageStore } from "@/lib/i18n/context";
import wordsData from "@/data/words.json";
import lessonsData from "@/data/lessons.json";
import type { Word, Lesson } from "@/types";
import { speak } from "@/lib/audio/tts";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuCheck, LuChevronsRight, LuRotateCw } from "react-icons/lu";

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

interface SentenceQuestion {
  word: Word;
  sentence: string;
  shuffledWords: string[];
  correctOrder: string[];
}

function createSentenceQuestion(word: Word): SentenceQuestion {
  const sentence = word.example_en;
  const correctOrder = sentence.split(/\s+/);
  const shuffledWords = shuffleArray([...correctOrder]);
  // Ensure it's actually shuffled
  if (JSON.stringify(shuffledWords) === JSON.stringify(correctOrder)) {
    const temp = shuffledWords[0];
    shuffledWords[0] = shuffledWords[shuffledWords.length - 1];
    shuffledWords[shuffledWords.length - 1] = temp;
  }
  return { word, sentence, shuffledWords, correctOrder };
}

function SentenceBuilderGameInner() {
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
    return shuffleArray(pool).slice(0, 8);
  }, [lessonId]);

  const questions = useMemo(
    () => gameWords.map((w) => createSentenceQuestion(w)),
    [gameWords]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [available, setAvailable] = useState<string[]>(questions[0]?.shuffledWords || []);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentQ = questions[currentIndex];

  const handleWordClick = useCallback(
    (wordItem: string, index: number) => {
      setPlaced((p) => [...p, wordItem]);
      setAvailable((a) => a.filter((_, i) => i !== index));
    },
    []
  );

  const handlePlacedClick = useCallback(
    (wordItem: string, index: number) => {
      setAvailable((a) => [...a, wordItem]);
      setPlaced((p) => p.filter((_, i) => i !== index));
    },
    []
  );

  const handleCheck = useCallback(() => {
    const correct =
      placed.join(" ").toLowerCase() ===
      currentQ.correctOrder.join(" ").toLowerCase();
    setIsCorrect(correct);
    setShowResult(true);
    if (correct) {
      playCorrect();
      setCorrectCount((c) => c + 1);
    } else {
      playWrong();
      setWrongCount((c) => c + 1);
    }
  }, [placed, currentQ]);

  const handleClear = useCallback(() => {
    setAvailable(currentQ.shuffledWords);
    setPlaced([]);
  }, [currentQ]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setPlaced([]);
      setAvailable(questions[nextIdx].shuffledWords);
      setShowResult(false);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, questions]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setPlaced([]);
    setAvailable(questions[0]?.shuffledWords || []);
    setShowResult(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setWrongCount(0);
    setCompleted(false);
  }, [questions]);

  return (
    <GameWrapper
      title={isHebrew() ? "בניית משפטים" : "Sentence Builder"}
      gameType="sentence-builder"
      currentItem={currentIndex + 1}
      totalItems={questions.length}
      correctCount={correctCount}
      wrongCount={wrongCount}
      isComplete={completed}
      onReset={handleReset}
    >
      {currentQ && (
        <div className="flex flex-col items-center gap-6 py-8 max-w-lg mx-auto">
          <p className="text-sm text-muted-foreground text-center">
            {isHebrew()
              ? "סדרו את המילים למשפט נכון"
              : "Arrange the words to form a correct sentence"}
          </p>

          {/* Hebrew clue */}
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-base px-4 py-2">
              {currentQ.word.he}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => speak(currentQ.sentence)}
            >
              <LuVolume2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Placed words area */}
          <Card className="w-full">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-2">
                {isHebrew() ? "המשפט שלכם:" : "Your sentence:"}
              </p>
              <div className="min-h-[48px] flex flex-wrap gap-2 p-2 border-2 border-dashed rounded-lg">
                {placed.length === 0 ? (
                  <span className="text-muted-foreground text-sm">
                    {isHebrew() ? "לחצו על מילים למטה..." : "Click words below..."}
                  </span>
                ) : (
                  placed.map((w, i) => (
                    <motion.button
                      key={`placed-${i}`}
                      layout
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium cursor-pointer hover:opacity-80"
                      onClick={() => handlePlacedClick(w, i)}
                    >
                      {w}
                    </motion.button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Available words */}
          {!showResult && (
            <div className="flex flex-wrap gap-2 justify-center">
              {available.map((w, i) => (
                <motion.button
                  key={`avail-${i}`}
                  layout
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-muted rounded-lg text-sm font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleWordClick(w, i)}
                >
                  {w}
                </motion.button>
              ))}
            </div>
          )}

          {/* Action buttons */}
          {!showResult && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleClear} className="gap-2">
                <LuRotateCw className="h-4 w-4" />
                {isHebrew() ? "נקה" : "Clear"}
              </Button>
              <Button
                onClick={handleCheck}
                disabled={placed.length !== currentQ.correctOrder.length}
                className="gap-2"
              >
                <LuCheck className="h-4 w-4" />
                {isHebrew() ? "בדיקה" : "Check"}
              </Button>
            </div>
          )}

          {/* Result */}
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <p
                className={`text-lg font-bold ${
                  isCorrect ? "text-green-600" : "text-red-600"
                }`}
              >
                {isCorrect
                  ? isHebrew()
                    ? "מצוין! 🎉"
                    : "Excellent! 🎉"
                  : isHebrew()
                  ? "לא נכון 😅"
                  : "Not quite 😅"}
              </p>
              {!isCorrect && (
                <p className="text-sm text-muted-foreground">
                  {isHebrew() ? "תשובה נכונה:" : "Correct:"}{" "}
                  <span className="font-medium">{currentQ.sentence}</span>
                </p>
              )}
              <Button onClick={handleNext} className="gap-2">
                <LuChevronsRight className="h-4 w-4" />
                {currentIndex < questions.length - 1
                  ? isHebrew()
                    ? "הבא"
                    : "Next"
                  : isHebrew()
                  ? "סיום"
                  : "Finish"}
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameWrapper>
  );
}

export default function SentenceBuilderGame() {
  return (
    <Suspense>
      <SentenceBuilderGameInner />
    </Suspense>
  );
}
