import { NextRequest, NextResponse } from "next/server";
import { checkAndUpdateStreak } from "@/lib/db/firebase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId" },
        { status: 400 }
      );
    }

    const { streakCount, bonusXP } = await checkAndUpdateStreak(userId);

    return NextResponse.json({
      success: true,
      data: {
        userId,
        streakCount,
        bonusXP,
        checkedAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
