"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import GameWrapper from "@/components/games/GameWrapper";
import { useLanguageStore } from "@/lib/i18n/context";
import wordsData from "@/data/words.json";
import lessonsData from "@/data/lessons.json";
import type { Word, Lesson } from "@/types";
import { speak } from "@/lib/audio/tts";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuCheck } from "react-icons/lu";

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

interface FillQuestion {
  word: Word;
  sentence: string;
  blank: string;
  options: string[];
}

function generateQuestion(word: Word, allWords: Word[]): FillQuestion {
  const sentence = word.example_en.replace(
    new RegExp(`\\b${word.en}\\b`, "i"),
    "___"
  );
  const distractors = shuffleArray(
    allWords.filter((w) => w.id !== word.id).map((w) => w.en)
  ).slice(0, 3);
  const options = shuffleArray([word.en, ...distractors]);
  return { word, sentence, blank: word.en, options };
}

function FillBlankGameInner() {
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

  const questions = useMemo(
    () => gameWords.map((w) => generateQuestion(w, words)),
    [gameWords]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [freeInput, setFreeInput] = useState("");
  const [mode, setMode] = useState<"choice" | "type">("choice");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentQ = questions[currentIndex];

  const checkAnswer = useCallback(
    (answer: string) => {
      const correct = answer.toLowerCase().trim() === currentQ.blank.toLowerCase();
      setIsCorrect(correct);
      setShowResult(true);
      if (correct) {
        playCorrect();
        setCorrectCount((c) => c + 1);
      } else {
        playWrong();
        setWrongCount((c) => c + 1);
      }
    },
    [currentQ]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
      setFreeInput("");
      setShowResult(false);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, questions.length]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setFreeInput("");
    setShowResult(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setWrongCount(0);
    setCompleted(false);
  }, []);

  return (
    <GameWrapper
      title={isHebrew() ? "השלמת חסר" : "Fill in the Blank"}
      gameType="fill-blank"
      currentItem={currentIndex + 1}
      totalItems={questions.length}
      correctCount={correctCount}
      wrongCount={wrongCount}
      isComplete={completed}
      onReset={handleReset}
    >
      {currentQ && (
        <div className="flex flex-col items-center gap-6 py-8 max-w-lg mx-auto">
          {/* Mode toggle */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={mode === "choice" ? "default" : "outline"}
              onClick={() => setMode("choice")}
            >
              {isHebrew() ? "בחירה מרובה" : "Multiple Choice"}
            </Button>
            <Button
              size="sm"
              variant={mode === "type" ? "default" : "outline"}
              onClick={() => setMode("type")}
            >
              {isHebrew() ? "הקלדה" : "Type Answer"}
            </Button>
          </div>

          {/* Hebrew clue */}
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {currentQ.word.he}
          </Badge>

          {/* Sentence with blank */}
          <Card className="w-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">
                  {isHebrew() ? "השלימו את המשפט:" : "Complete the sentence:"}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => speak(currentQ.word.example_en)}
                >
                  <LuVolume2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xl text-center font-medium leading-relaxed">
                {currentQ.sentence.split("___").map((part, i, arr) => (
                  <span key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span
                        className={`inline-block min-w-[80px] border-b-2 mx-1 px-2 ${
                          showResult
                            ? isCorrect
                              ? "border-green-500 text-green-600"
                              : "border-red-500 text-red-600"
                            : "border-primary"
                        }`}
                      >
                        {showResult
                          ? isCorrect
                            ? selectedAnswer || freeInput
                            : currentQ.blank
                          : selectedAnswer || freeInput || " "}
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </CardContent>
          </Card>

          {/* Answer area */}
          {!showResult && (
            <AnimatePresence mode="wait">
              {mode === "choice" ? (
                <motion.div
                  key="choice"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-2 gap-3 w-full"
                >
                  {currentQ.options.map((opt) => (
                    <Button
                      key={opt}
                      variant={selectedAnswer === opt ? "default" : "outline"}
                      className="text-base py-6"
                      onClick={() => {
                        setSelectedAnswer(opt);
                        checkAnswer(opt);
                      }}
                    >
                      {opt}
                    </Button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="type"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2 w-full"
                >
                  <Input
                    value={freeInput}
                    onChange={(e) => setFreeInput(e.target.value)}
                    placeholder={isHebrew() ? "הקלידו את המילה..." : "Type the word..."}
                    className="text-base"
                    dir="ltr"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && freeInput.trim()) {
                        checkAnswer(freeInput);
                      }
                    }}
                  />
                  <Button
                    onClick={() => checkAnswer(freeInput)}
                    disabled={!freeInput.trim()}
                  >
                    <LuCheck className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Result feedback */}
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <p
                className={`text-lg font-semibold ${
                  isCorrect ? "text-green-600" : "text-red-600"
                }`}
              >
                {isCorrect
                  ? isHebrew()
                    ? "נכון! 🎉"
                    : "Correct! 🎉"
                  : isHebrew()
                  ? `לא נכון. התשובה: ${currentQ.blank}`
                  : `Wrong. The answer is: ${currentQ.blank}`}
              </p>
              <Button onClick={handleNext}>
                {currentIndex < questions.length - 1
                  ? isHebrew()
                    ? "הבא →"
                    : "Next →"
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

export default function FillBlankGame() {
  return (
    <Suspense>
      <FillBlankGameInner />
    </Suspense>
  );
}
