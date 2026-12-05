import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildLeagueBoard,
  capSuspiciousXpGain,
  type LeagueTier,
  type LeaderboardEntry,
} from "@/packages/gamification";

const SAMPLE_ENTRIES: LeaderboardEntry[] = [
  { userId: "u-1", displayName: "Madina K.", league: "Bronza", weeklyXp: 420 },
  { userId: "u-2", displayName: "Timur A.", league: "Bronza", weeklyXp: 365 },
  { userId: "u-3", displayName: "Jasur B.", league: "Bronza", weeklyXp: 310 },
  { userId: "u-4", displayName: "Sevara M.", league: "Bronza", weeklyXp: 245 },
  { userId: "u-5", displayName: "Dilshod R.", league: "Kumush", weeklyXp: 680 },
  { userId: "u-6", displayName: "Nilufar S.", league: "Kumush", weeklyXp: 590 },
  { userId: "u-7", displayName: "Azizbek T.", league: "Oltin", weeklyXp: 1120 },
  { userId: "u-8", displayName: "Malika N.", league: "Oltin", weeklyXp: 980 },
];

const xpPostSchema = z.object({
  xpDelta: z.number().int().min(1).max(200),
  xpEarnedLastMinute: z.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
  const leagueParam = request.nextUrl.searchParams.get("league");
  const league: LeagueTier =
    leagueParam === "Kumush" || leagueParam === "Oltin" ? leagueParam : "Bronza";
  const currentUserId = request.nextUrl.searchParams.get("userId") ?? "me";
  const myXp = Number(request.nextUrl.searchParams.get("myXp") ?? "180") || 0;
  const myName = request.nextUrl.searchParams.get("myName") ?? "Siz";

  const combined: LeaderboardEntry[] = [
    ...SAMPLE_ENTRIES,
    { userId: currentUserId, displayName: myName, league, weeklyXp: myXp },
  ];

  const board = buildLeagueBoard(combined, league, currentUserId, 20);
  return NextResponse.json({
    league,
    ...board,
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }
  const parsed = xpPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri XP qiymati" }, { status: 400 });
  }

  const check = capSuspiciousXpGain(
    parsed.data.xpDelta,
    parsed.data.xpEarnedLastMinute,
  );
  return NextResponse.json({
    ok: true,
    acceptedXp: check.acceptedXp,
    flaggedSuspicious: check.flaggedSuspicious,
  });
}
