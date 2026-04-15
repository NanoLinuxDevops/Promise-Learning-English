// Word pair data type
export interface Word {
  id: number;
  he: string;
  en: string;
  phonetic: string;
  ipa: string;
  category: string;
  example_en: string;
  example_he: string;
}

// Lesson data type
export interface Lesson {
  id: number;
  title_en: string;
  title_he: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1";
  xp_reward: number;
  word_ids: number[];
  modules: GameType[];
  description_en: string;
  description_he: string;
}

// Story data type
export interface Story {
  id: number;
  title_en: string;
  title_he: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1";
  text: string;
  questions: StoryQuestion[];
}

export interface StoryQuestion {
  q: string;
  q_he: string;
  options: string[];
  answer: number;
}

// Grammar rule data type
export interface GrammarRule {
  id: number;
  topic_en: string;
  topic_he: string;
  explanation_he: string;
  examples: { en: string; he: string }[];
}

// Badge data type
export interface Badge {
  id: number;
  name_en: string;
  name_he: string;
  icon: string;
  requirement_type: "xp" | "streak" | "words" | "lessons" | "perfect" | "games";
  requirement_value: number;
  description_en: string;
  description_he: string;
}

// Game types
export type GameType =
  | "flashcard"
  | "fill-blank"
  | "dictation"
  | "word-match"
  | "sentence-builder"
  | "pronunciation"
  | "story";

// User types (for client-side state)
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  streak_count: number;
  total_xp: number;
  level: number;
  created_at: string;
}

// SM-2 algorithm types
export interface SM2Card {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string;
}

export type SM2Quality = 1 | 2 | 3 | 4 | 5;

// Game session state
export interface GameSession {
  gameType: GameType;
  lessonId?: number;
  currentIndex: number;
  totalItems: number;
  score: number;
  correctCount: number;
  answers: GameAnswer[];
  isComplete: boolean;
  startedAt: string;
}

export interface GameAnswer {
  wordId: number;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  timeTaken?: number;
}

// Fill-in-the-blank sentence type
export interface FillBlankSentence {
  id: number;
  sentence: string;
  blank_word: string;
  hint_he: string;
  options: string[];
  word_id: number;
}

// Sentence builder type
export interface SentenceBuilderItem {
  id: number;
  words_scrambled: string[];
  correct_order: string[];
  hint_he: string;
  word_id: number;
}

// Leaderboard entry
export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  avatar?: string;
  total_xp: number;
  level: number;
}

// Language type
export type Language = "he" | "en";
