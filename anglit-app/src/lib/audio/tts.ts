"use client";

/**
 * Browser-native TTS wrapper using Web Speech API
 * Selects the most natural-sounding English voice available
 */

let cachedVoice: SpeechSynthesisVoice | null = null;

const PREFERRED_VOICE_NAMES = [
  "Google UK English Female",
  "Google UK English Male",
  "Google US English",
  "Microsoft Aria Online (Natural)",
  "Microsoft Jenny Online (Natural)",
  "Microsoft Guy Online (Natural)",
  "Samantha",
  "Daniel",
  "Karen",
  "Moira",
];

function getBestVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  for (const preferred of PREFERRED_VOICE_NAMES) {
    const match = voices.find((v) => v.name === preferred);
    if (match) {
      cachedVoice = match;
      return match;
    }
  }

  const englishVoices = voices.filter((v) => v.lang.startsWith("en"));

  const natural = englishVoices.find(
    (v) =>
      v.name.toLowerCase().includes("natural") ||
      v.name.toLowerCase().includes("enhanced") ||
      v.name.toLowerCase().includes("premium")
  );
  if (natural) {
    cachedVoice = natural;
    return natural;
  }

  const remote = englishVoices.find((v) => !v.localService);
  if (remote) {
    cachedVoice = remote;
    return remote;
  }

  if (englishVoices.length > 0) {
    cachedVoice = englishVoices[0];
    return englishVoices[0];
  }

  return null;
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    getBestVoice();
  };
}

export function speak(text: string, rate: number = 0.92): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.05;
  utterance.volume = 1.0;

  const voice = getBestVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  window.speechSynthesis.speak(utterance);
}

export function speakSlow(text: string): void {
  speak(text, 0.6);
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function isTTSSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
