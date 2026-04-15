"use client";

const audioCache: Record<string, HTMLAudioElement> = {};

function playSound(src: string): void {
  if (typeof window === "undefined") return;

  if (!audioCache[src]) {
    audioCache[src] = new Audio(src);
  }

  const audio = audioCache[src];
  audio.currentTime = 0;
  audio.play().catch(() => {
    // Audio play failed (user hasn't interacted yet)
  });
}

export function playCorrect(): void {
  playSound("/sounds/correct.mp3");
}

export function playWrong(): void {
  playSound("/sounds/wrong.mp3");
}

export function playLevelUp(): void {
  playSound("/sounds/levelup.mp3");
}
