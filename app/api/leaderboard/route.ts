import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildLeagueBoard,
  capSuspiciousXpGain,
  type LeagueTier,
  type LeaderboardEntry,
} from "@/packages/gamification";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError } from "@/lib/auth/http";

/** Clearly-labeled filler shown only when a league doesn't have enough real players yet. */
const SAMPLE_ENTRIES: LeaderboardEntry[] = [
  {
    userId: "sample-1",
    displayName: "Madina K.",
    league: "Bronza",
    weeklyXp: 420,
    isSample: true,
  },
  {
    userId: "sample-2",
    displayName: "Timur A.",
    league: "Bronza",
    weeklyXp: 365,
    isSample: true,
  },
  {
    userId: "sample-3",
    displayName: "Jasur B.",
    league: "Bronza",
    weeklyXp: 310,
    isSample: true,
  },
  {
    userId: "sample-5",
    displayName: "Dilshod R.",
    league: "Kumush",
    weeklyXp: 680,
    isSample: true,
  },
  {
    userId: "sample-6",
    displayName: "Nilufar S.",
    league: "Kumush",
    weeklyXp: 590,
    isSample: true,
  },
  {
    userId: "sample-7",
    displayName: "Azizbek T.",
    league: "Oltin",
    weeklyXp: 1120,
    isSample: true,
  },
  {
    userId: "sample-8",
    displayName: "Malika N.",
    league: "Oltin",
    weeklyXp: 980,
    isSample: true,
  },
];
const MIN_REAL_ENTRIES = 4;

const xpPostSchema = z.object({
  xpDelta: z.number().int().min(1).max(200),
  xpEarnedLastMinute: z.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
  const { user } = await currentUser();
  if (!user) return jsonError("unauthorized", 401);

  const admin = createAdmin();
  const { data: me } = await admin
    .from("weekly_leaderboard")
    .select("league")
    .eq("user_id", user.id)
    .maybeSingle();
  const leagueParam = request.nextUrl.searchParams.get("league");
  const league: LeagueTier =
    leagueParam === "Kumush" || leagueParam === "Oltin"
      ? leagueParam
      : leagueParam === "Bronza"
        ? "Bronza"
        : ((me?.league as LeagueTier | undefined) ?? "Bronza");

  const { data: rows } = await admin
    .from("weekly_leaderboard")
    .select("user_id, display_name, league, weekly_xp")
    .eq("league", league)
    .gt("weekly_xp", 0)
    .order("weekly_xp", { ascending: false })
    .limit(50);

  const real: LeaderboardEntry[] = (rows ?? []).map((r) => ({
    userId: r.user_id,
    displayName: r.display_name,
    league: r.league as LeagueTier,
    weeklyXp: r.weekly_xp,
  }));
  const padded =
    real.length < MIN_REAL_ENTRIES
      ? [...real, ...SAMPLE_ENTRIES.filter((s) => s.league === league)]
      : real;

  const board = buildLeagueBoard(padded, league, user.id, 20);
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
    return NextResponse.json(
      { error: "Noto‘g‘ri XP qiymati" },
      { status: 400 },
    );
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
