import { NextRequest, NextResponse } from "next/server";
import { getWordMastery, saveWordMastery } from "@/lib/db/firebase";
import { updateSM2 } from "@/lib/gamification/sm2";
import type { SM2Quality } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, wordId, quality } = body;

    if (!userId || !wordId || quality === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (quality < 0 || quality > 5) {
      return NextResponse.json(
        { error: "Quality must be between 0 and 5" },
        { status: 400 }
      );
    }

    const existing = await getWordMastery(userId, wordId);
    const card = existing
      ? {
          ease_factor: existing.ease_factor as number,
          interval_days: existing.interval_days as number,
          repetitions: existing.repetitions as number,
          next_review: existing.next_review as string,
        }
      : { ease_factor: 2.5, interval_days: 1, repetitions: 0, next_review: new Date().toISOString() };

    const updated = updateSM2(card, quality as SM2Quality);
    await saveWordMastery(userId, wordId, updated);

    return NextResponse.json({
      success: true,
      data: {
        userId,
        wordId,
        quality,
        nextReview: updated.next_review,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
