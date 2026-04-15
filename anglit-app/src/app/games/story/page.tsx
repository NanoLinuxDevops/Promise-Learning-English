"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLanguageStore } from "@/lib/i18n/context";
import storiesData from "@/data/stories.json";
import { speak } from "@/lib/audio/tts";
import { playCorrect, playWrong } from "@/lib/audio/sfx";
import { LuVolume2, LuBookOpen, LuArrowLeft, LuChevronsRight } from "react-icons/lu";

interface StoryQuestion {
  q: string;
  q_he: string;
  options: string[];
  answer: number;
}

interface Story {
  id: number;
  title_en: string;
  title_he: string;
  level: string;
  text: string;
  questions: StoryQuestion[];
}

const stories = storiesData as Story[];

export default function StoryModePage() {
  const { isHebrew } = useLanguageStore();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [phase, setPhase] = useState<"list" | "reading" | "quiz" | "results">(
    "list"
  );
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const handleSelectStory = useCallback((story: Story) => {
    setSelectedStory(story);
    setPhase("reading");
    setCurrentQuestion(0);
    setCorrectCount(0);
  }, []);

  const handleAnswer = useCallback(
    (index: number) => {
      if (!selectedStory || showAnswer) return;
      setSelectedAnswer(index);
      setShowAnswer(true);
      if (index === selectedStory.questions[currentQuestion].answer) {
        playCorrect();
        setCorrectCount((c) => c + 1);
      } else {
        playWrong();
      }
    },
    [selectedStory, showAnswer, currentQuestion]
  );

  const handleNextQuestion = useCallback(() => {
    if (!selectedStory) return;
    if (currentQuestion < selectedStory.questions.length - 1) {
      setCurrentQuestion((q) => q + 1);
      setSelectedAnswer(null);
      setShowAnswer(false);
    } else {
      setPhase("results");
    }
  }, [currentQuestion, selectedStory]);

  const handleBack = useCallback(() => {
    setSelectedStory(null);
    setPhase("list");
  }, []);

  // Story list
  if (phase === "list") {
    return (
      <div className="container mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            {isHebrew() ? "📖 מצב סיפור" : "📖 Story Mode"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {isHebrew()
              ? "קראו סיפורים באנגלית וענו על שאלות הבנה"
              : "Read English stories and answer comprehension questions"}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((story, i) => (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card
                className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1"
                onClick={() => handleSelectStory(story)}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <Badge>{story.level}</Badge>
                    <span className="text-2xl">📖</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-1">
                    {isHebrew() ? story.title_he : story.title_en}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {story.questions.length} {isHebrew() ? "שאלות" : "questions"}
                  </p>
                  <Button size="sm" className="w-full gap-2">
                    <LuBookOpen className="h-4 w-4" />
                    {isHebrew() ? "קראו עכשיו" : "Read Now"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (!selectedStory) return null;

  // Reading phase
  if (phase === "reading") {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <Button variant="ghost" size="sm" className="gap-2 mb-4" onClick={handleBack}>
          <LuArrowLeft className="h-4 w-4" />
          {isHebrew() ? "חזרה" : "Back"}
        </Button>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">
              {isHebrew() ? selectedStory.title_he : selectedStory.title_en}
            </h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => speak(selectedStory.text)}
            >
              <LuVolume2 className="h-5 w-5" />
            </Button>
          </div>

          {/* Story text */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <p className="text-base leading-relaxed whitespace-pre-line" dir="ltr">
                {selectedStory.text}
              </p>
            </CardContent>
          </Card>

          <Button className="w-full gap-2" onClick={() => setPhase("quiz")}>
            <LuChevronsRight className="h-4 w-4" />
            {isHebrew() ? "לשאלות הבנה" : "Start Comprehension Quiz"}
          </Button>
        </motion.div>
      </div>
    );
  }

  // Quiz phase
  if (phase === "quiz") {
    const q = selectedStory.questions[currentQuestion];
    return (
      <div className="container mx-auto px-4 py-6 max-w-lg">
        <div className="mb-4">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>
              {isHebrew() ? "שאלה" : "Question"} {currentQuestion + 1}/
              {selectedStory.questions.length}
            </span>
            <span>
              {correctCount}/{currentQuestion + (showAnswer ? 1 : 0)}{" "}
              {isHebrew() ? "נכון" : "correct"}
            </span>
          </div>
          <Progress
            value={
              ((currentQuestion + (showAnswer ? 1 : 0)) /
                selectedStory.questions.length) *
              100
            }
          />
        </div>

        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card>
            <CardContent className="p-6">
              <p className="text-lg font-medium mb-1" dir="ltr">
                {q.q}
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                {q.q_he}
              </p>

              <div className="space-y-3">
                {q.options.map((opt, i) => (
                  <Button
                    key={i}
                    variant={
                      showAnswer
                        ? i === q.answer
                          ? "default"
                          : selectedAnswer === i
                          ? "destructive"
                          : "outline"
                        : selectedAnswer === i
                        ? "default"
                        : "outline"
                    }
                    className={`w-full justify-start text-start py-4 ${
                      showAnswer && i === q.answer
                        ? "bg-green-500 hover:bg-green-500 text-white"
                        : ""
                    }`}
                    onClick={() => handleAnswer(i)}
                    disabled={showAnswer}
                  >
                    <span className="me-2 font-bold opacity-50">
                      {String.fromCharCode(65 + i)}.
                    </span>
                    {opt}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {showAnswer && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex justify-center"
            >
              <Button onClick={handleNextQuestion} className="gap-2">
                <LuChevronsRight className="h-4 w-4" />
                {currentQuestion < selectedStory.questions.length - 1
                  ? isHebrew()
                    ? "שאלה הבאה"
                    : "Next Question"
                  : isHebrew()
                  ? "ראו תוצאות"
                  : "See Results"}
              </Button>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  // Results phase
  if (phase === "results") {
    const score = Math.round(
      (correctCount / selectedStory.questions.length) * 100
    );
    return (
      <div className="container mx-auto px-4 py-6 max-w-lg">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Card>
            <CardContent className="p-8">
              <p className="text-5xl mb-4">
                {score >= 80 ? "🌟" : score >= 60 ? "👍" : "💪"}
              </p>
              <h2 className="text-2xl font-bold mb-2">
                {score >= 80
                  ? isHebrew()
                    ? "מצוין!"
                    : "Excellent!"
                  : score >= 60
                  ? isHebrew()
                    ? "כל הכבוד!"
                    : "Well Done!"
                  : isHebrew()
                  ? "המשיכו להתאמן!"
                  : "Keep Practicing!"}
              </h2>
              <p className="text-4xl font-bold text-primary mb-2">{score}%</p>
              <p className="text-muted-foreground mb-6">
                {correctCount}/{selectedStory.questions.length}{" "}
                {isHebrew() ? "תשובות נכונות" : "correct answers"}
              </p>

              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={handleBack}>
                  {isHebrew() ? "חזרה לסיפורים" : "Back to Stories"}
                </Button>
                <Button
                  onClick={() => {
                    setPhase("reading");
                    setCurrentQuestion(0);
                    setCorrectCount(0);
                    setSelectedAnswer(null);
                    setShowAnswer(false);
                  }}
                >
                  {isHebrew() ? "נסו שוב" : "Try Again"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return null;
}
