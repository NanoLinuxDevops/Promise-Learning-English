import { NextRequest, NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/db/firebase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "weekly";
    const limitCount = Math.min(Number(searchParams.get("limit")) || 10, 100);

    const entries = await getLeaderboard(limitCount);

    return NextResponse.json({
      success: true,
      data: { period, entries },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
