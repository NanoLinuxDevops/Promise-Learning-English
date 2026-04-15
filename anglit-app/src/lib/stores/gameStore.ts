"use client";

import { create } from "zustand";
import type { GameSession, GameAnswer, GameType } from "@/types";

interface GameStore {
  session: GameSession | null;
  startGame: (gameType: GameType, totalItems: number, lessonId?: number) => void;
  submitAnswer: (answer: GameAnswer) => void;
  nextItem: () => void;
  completeGame: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  session: null,

  startGame: (gameType, totalItems, lessonId) => {
    set({
      session: {
        gameType,
        lessonId,
        currentIndex: 0,
        totalItems,
        score: 0,
        correctCount: 0,
        answers: [],
        isComplete: false,
        startedAt: new Date().toISOString(),
      },
    });
  },

  submitAnswer: (answer) => {
    const { session } = get();
    if (!session) return;

    set({
      session: {
        ...session,
        score: session.score + (answer.correct ? 1 : 0),
        correctCount: session.correctCount + (answer.correct ? 1 : 0),
        answers: [...session.answers, answer],
      },
    });
  },

  nextItem: () => {
    const { session } = get();
    if (!session) return;

    const nextIndex = session.currentIndex + 1;
    if (nextIndex >= session.totalItems) {
      set({
        session: { ...session, currentIndex: nextIndex, isComplete: true },
      });
    } else {
      set({ session: { ...session, currentIndex: nextIndex } });
    }
  },

  completeGame: () => {
    const { session } = get();
    if (!session) return;
    set({ session: { ...session, isComplete: true } });
  },

  resetGame: () => {
    set({ session: null });
  },
}));
