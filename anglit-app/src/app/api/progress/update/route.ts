import { NextRequest, NextResponse } from "next/server";
import { saveProgress, updateUserXP, getUser } from "@/lib/db/firebase";
import { calculateLevel } from "@/lib/gamification/engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, lessonId, gameType, score, xpEarned } = body;

    if (!userId || !gameType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await saveProgress(userId, { lessonId, gameType, score, xpEarned });

    const userData = await getUser(userId);
    const currentXP = (userData as Record<string, unknown>)?.total_xp as number || 0;
    const newLevel = calculateLevel(currentXP + (xpEarned || 0));
    await updateUserXP(userId, xpEarned || 0, newLevel);

    return NextResponse.json({
      success: true,
      data: {
        userId,
        lessonId,
        gameType,
        score,
        xpEarned,
        newLevel,
        updatedAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
