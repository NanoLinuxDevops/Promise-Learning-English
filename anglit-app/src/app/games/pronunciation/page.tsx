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
import { startListening, isSpeechRecognitionSupported } from "@/lib/audio/recognition";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuMic, LuMicOff, LuChevronsRight, LuLoaderCircle } from "react-icons/lu";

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

function normalizeForCompare(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

function PronunciationGameInner() {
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const currentWord = gameWords[currentIndex];

  const handleListen = useCallback(async () => {
    if (!speechSupported) {
      setError(
        isHebrew()
          ? "הדפדפן שלך לא תומך בזיהוי דיבור"
          : "Your browser doesn't support speech recognition"
      );
      return;
    }

    setIsListening(true);
    setError(null);
    setTranscript(null);

    try {
      const result = await startListening();
      setTranscript(result.transcript);
      setConfidence(result.confidence);

      const correct =
        normalizeForCompare(result.transcript) ===
        normalizeForCompare(currentWord.en);

      setIsCorrect(correct);
      setShowResult(true);

      if (correct) {
        playCorrect();
        setCorrectCount((c) => c + 1);
      } else {
        playWrong();
        setWrongCount((c) => c + 1);
      }
    } catch {
      setError(
        isHebrew()
          ? "לא הצלחנו לזהות. נסו שוב."
          : "Could not recognize. Try again."
      );
    } finally {
      setIsListening(false);
    }
  }, [speechSupported, currentWord, isHebrew]);

  const handleNext = useCallback(() => {
    if (currentIndex < gameWords.length - 1) {
      setCurrentIndex((i) => i + 1);
      setTranscript(null);
      setShowResult(false);
      setError(null);
    } else {
      setCompleted(true);
    }
  }, [currentIndex, gameWords.length]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setTranscript(null);
    setShowResult(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setWrongCount(0);
    setCompleted(false);
    setError(null);
    setIsListening(false);
  }, []);

  const getScoreEmoji = (conf: number) => {
    if (conf >= 0.9) return "🌟";
    if (conf >= 0.7) return "👍";
    if (conf >= 0.5) return "😊";
    return "💪";
  };

  return (
    <GameWrapper
      title={isHebrew() ? "הגייה" : "Pronunciation"}
      gameType="pronunciation"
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
              ? "הקשיבו למילה ואז אמרו אותה"
              : "Listen to the word and then say it"}
          </p>

          {/* Word Card */}
          <Card className="w-full max-w-xs">
            <CardContent className="p-6 text-center">
              <p className="text-lg text-muted-foreground mb-2">
                {currentWord.he}
              </p>
              <p className="text-3xl font-bold mb-2">{currentWord.en}</p>
              <p className="text-sm text-muted-foreground mb-4">
                {currentWord.ipa}
              </p>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => speak(currentWord.en)}
              >
                <LuVolume2 className="h-4 w-4" />
                {isHebrew() ? "השמעה" : "Listen"}
              </Button>
            </CardContent>
          </Card>

          {/* Mic button */}
          {!showResult && (
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
            >
              <Button
                size="lg"
                className={`rounded-full w-20 h-20 ${
                  isListening
                    ? "bg-red-500 hover:bg-red-600 animate-pulse"
                    : "bg-primary hover:bg-primary/90"
                }`}
                onClick={handleListen}
                disabled={isListening}
              >
                {isListening ? (
                  <LuLoaderCircle className="h-8 w-8 animate-spin text-white" />
                ) : (
                  <LuMic className="h-8 w-8 text-white" />
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-2">
                {isListening
                  ? isHebrew()
                    ? "מקשיב..."
                    : "Listening..."
                  : isHebrew()
                  ? "לחצו ודברו"
                  : "Tap and speak"}
              </p>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          {/* Result */}
          {showResult && transcript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="text-center">
                <p className="text-3xl mb-2">
                  {getScoreEmoji(confidence)}
                </p>
                <p
                  className={`text-xl font-bold ${
                    isCorrect ? "text-green-600" : "text-amber-600"
                  }`}
                >
                  {isCorrect
                    ? isHebrew()
                      ? "מצוין!"
                      : "Excellent!"
                    : isHebrew()
                    ? "נסיון טוב!"
                    : "Good try!"}
                </p>
              </div>

              <Card className="w-full">
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {isHebrew() ? "אמרתם:" : "You said:"}
                    </span>
                    <span className="font-medium">{transcript}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {isHebrew() ? "מטרה:" : "Target:"}
                    </span>
                    <span className="font-medium">{currentWord.en}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {isHebrew() ? "ביטחון:" : "Confidence:"}
                    </span>
                    <Badge variant={confidence > 0.7 ? "default" : "secondary"}>
                      {Math.round(confidence * 100)}%
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" onClick={handleListen}>
                  <LuMic className="h-4 w-4 me-2" />
                  {isHebrew() ? "נסו שוב" : "Try Again"}
                </Button>
                <Button onClick={handleNext} className="gap-2">
                  <LuChevronsRight className="h-4 w-4" />
                  {currentIndex < gameWords.length - 1
                    ? isHebrew()
                      ? "הבא"
                      : "Next"
                    : isHebrew()
                    ? "סיום"
                    : "Finish"}
                </Button>
              </div>
            </motion.div>
          )}

          {/* No speech support fallback */}
          {!speechSupported && (
            <Card className="w-full border-amber-200 bg-amber-50 dark:bg-amber-950/20">
              <CardContent className="p-4 text-center">
                <LuMicOff className="h-6 w-6 mx-auto mb-2 text-amber-500" />
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  {isHebrew()
                    ? "זיהוי דיבור לא נתמך בדפדפן זה. נסו Chrome."
                    : "Speech recognition not supported. Try Chrome."}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </GameWrapper>
  );
}

export default function PronunciationGame() {
  return (
    <Suspense>
      <PronunciationGameInner />
    </Suspense>
  );
}
