import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  increment,
  Timestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

// ---------- Users ----------

export async function getUser(userId: string) {
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createUser(userId: string, data: {
  email: string;
  name: string;
  avatar?: string;
}) {
  await setDoc(doc(db, "users", userId), {
    email: data.email,
    name: data.name,
    avatar: data.avatar || null,
    streak_count: 0,
    total_xp: 0,
    level: 1,
    last_active_date: new Date().toISOString().split("T")[0],
    created_at: serverTimestamp(),
  });
}

export async function updateUserXP(userId: string, xpAmount: number, newLevel: number) {
  await updateDoc(doc(db, "users", userId), {
    total_xp: increment(xpAmount),
    level: newLevel,
  });
}

export async function updateUserStreak(userId: string, streakCount: number) {
  await updateDoc(doc(db, "users", userId), {
    streak_count: streakCount,
    last_active_date: new Date().toISOString().split("T")[0],
  });
}

// ---------- Leaderboard ----------

export async function getLeaderboard(limitCount: number = 10) {
  const q = query(
    collection(db, "users"),
    orderBy("total_xp", "desc"),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d, i) => ({
    rank: i + 1,
    user_id: d.id,
    name: d.data().name,
    xp: d.data().total_xp,
    streak: d.data().streak_count,
    level: d.data().level,
  }));
}

// ---------- Progress ----------

export async function saveProgress(userId: string, data: {
  lessonId?: number;
  gameType: string;
  score: number;
  xpEarned: number;
}) {
  const progressRef = doc(collection(db, "users", userId, "progress"));
  await setDoc(progressRef, {
    ...data,
    completedAt: serverTimestamp(),
  });
}

export async function getLessonsCompleted(userId: string): Promise<number> {
  const q = query(collection(db, "users", userId, "progress"));
  const snap = await getDocs(q);
  const lessonIds = new Set<number>();
  snap.docs.forEach((d) => {
    if (d.data().lessonId) lessonIds.add(d.data().lessonId);
  });
  return lessonIds.size;
}

// ---------- Word Mastery (SM-2) ----------

export async function getWordMastery(userId: string, wordId: number) {
  const snap = await getDoc(doc(db, "users", userId, "wordMastery", String(wordId)));
  return snap.exists() ? snap.data() : null;
}

export async function saveWordMastery(userId: string, wordId: number, data: {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string;
}) {
  await setDoc(doc(db, "users", userId, "wordMastery", String(wordId)), {
    ...data,
    updated_at: serverTimestamp(),
  }, { merge: true });
}

export async function getWordsLearned(userId: string): Promise<number> {
  const q = query(collection(db, "users", userId, "wordMastery"));
  const snap = await getDocs(q);
  return snap.size;
}

// ---------- Badges ----------

export async function getUserBadges(userId: string): Promise<number[]> {
  const q = query(collection(db, "users", userId, "badges"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => Number(d.id));
}

export async function awardBadge(userId: string, badgeId: number) {
  await setDoc(doc(db, "users", userId, "badges", String(badgeId)), {
    earned_at: serverTimestamp(),
  });
}

// ---------- Streak ----------

export async function checkAndUpdateStreak(userId: string) {
  const userData = await getUser(userId);
  if (!userData) return { streakCount: 0, bonusXP: 0 };

  const lastActive = (userData as Record<string, unknown>).last_active_date as string;
  const today = new Date().toISOString().split("T")[0];

  if (lastActive === today) {
    return {
      streakCount: (userData as Record<string, unknown>).streak_count as number,
      bonusXP: 0,
    };
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  let newStreak: number;
  let bonusXP = 0;

  if (lastActive === yesterday) {
    newStreak = ((userData as Record<string, unknown>).streak_count as number) + 1;
    if (newStreak % 7 === 0) bonusXP = 25;
  } else {
    newStreak = 1;
  }

  await updateUserStreak(userId, newStreak);
  return { streakCount: newStreak, bonusXP };
}

export { serverTimestamp, Timestamp };
