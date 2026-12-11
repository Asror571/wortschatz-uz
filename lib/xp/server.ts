import { createAdmin } from "@/lib/supabase/admin";
import { tashkentDay } from "@/lib/srs";
import {
  DAILY_XP_CAP,
  applyDailyCap,
  levelFromXp,
  tashkentDayStartIso,
  type LevelInfo,
  type XpEventType,
} from "./config";

export type XpGrantRequest = {
  type: XpEventType;
  sourceType: string;
  sourceId: string;
  amount: number;
};

export type StreakSnapshot = {
  currentDays: number;
  longestDays: number;
  freezeCount: number;
  lastActiveDate: string | null;
};

export type XpAwardResult = {
  awardedTotal: number;
  awardedByType: Partial<Record<XpEventType, number>>;
  totalXp: number;
  todayXp: number;
  dailyCap: number;
  capped: boolean;
  oldLevel: number;
  newLevel: number;
  leveledUp: boolean;
  levelInfo: LevelInfo;
  streak?: StreakSnapshot;
};

function dayDiff(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00Z`);
  const b = Date.parse(`${toDay}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

function isoWeekStart(now: Date): string {
  const day = now.getUTCDay() || 7; // Monday = 1 ... Sunday = 7
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() - (day - 1));
  return monday.toISOString().slice(0, 10);
}

async function addWeeklyLeaderboardXp(
  userId: string,
  amount: number,
  now: Date,
): Promise<void> {
  if (amount <= 0) return;
  try {
    const admin = createAdmin();
    const { data: userRow } = await admin
      .from("users")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle();
    const { data: existing } = await admin
      .from("weekly_leaderboard")
      .select("weekly_xp")
      .eq("user_id", userId)
      .maybeSingle();
    await admin.from("weekly_leaderboard").upsert(
      {
        user_id: userId,
        display_name: userRow?.display_name ?? "O‘quvchi",
        weekly_xp: (existing?.weekly_xp ?? 0) + amount,
        week_start: isoWeekStart(now),
        updated_at: now.toISOString(),
      },
      { onConflict: "user_id" },
    );
  } catch {
    // Leaderboard placement is best-effort; never block XP awarding on it.
  }
}

export async function syncServerDailyStatsAndStreak(
  userId: string,
  xpAdded: number,
  sourceType: string,
  now = new Date(),
): Promise<StreakSnapshot> {
  const fallback: StreakSnapshot = {
    currentDays: 1,
    longestDays: 1,
    freezeCount: 1,
    lastActiveDate: tashkentDay(now),
  };

  try {
    const admin = createAdmin();
    const today = tashkentDay(now);

    const { data: prevStat } = await admin
      .from("daily_stats")
      .select("xp, new_words, reviews, minutes")
      .eq("user_id", userId)
      .eq("date", today)
      .maybeSingle();

    const isReview =
      sourceType.includes("review") || sourceType.includes("srs");
    const isLessonOrWord =
      sourceType.includes("lesson") ||
      sourceType.includes("a0") ||
      sourceType.includes("word");

    await admin.from("daily_stats").upsert(
      {
        user_id: userId,
        date: today,
        xp: (Number(prevStat?.xp ?? 0) || 0) + Math.max(0, Math.round(xpAdded)),
        new_words:
          (Number(prevStat?.new_words ?? 0) || 0) + (isLessonOrWord ? 1 : 0),
        reviews: (Number(prevStat?.reviews ?? 0) || 0) + (isReview ? 1 : 0),
        minutes: (Number(prevStat?.minutes ?? 0) || 0) + 2,
      },
      { onConflict: "user_id,date" },
    );

    const { data: streakRow } = await admin
      .from("streaks")
      .select("current_days, longest_days, last_active_date, freeze_count")
      .eq("user_id", userId)
      .maybeSingle();

    const prevCurrent = Number(streakRow?.current_days ?? 0) || 0;
    const prevLongest = Number(streakRow?.longest_days ?? 0) || 0;
    const prevFreeze =
      streakRow?.freeze_count != null ? Number(streakRow.freeze_count) : 1;
    const lastDate =
      typeof streakRow?.last_active_date === "string"
        ? streakRow.last_active_date
        : null;

    let currentDays = 1;
    let freezeCount = prevFreeze;

    if (!lastDate) {
      currentDays = 1;
    } else if (lastDate === today) {
      currentDays = Math.max(1, prevCurrent);
    } else {
      const gap = dayDiff(lastDate, today);
      if (gap === 1) {
        currentDays = prevCurrent + 1;
      } else if (gap === 2 && freezeCount > 0) {
        freezeCount -= 1;
        currentDays = prevCurrent + 1;
      } else if (gap > 1) {
        currentDays = 1;
      } else {
        currentDays = Math.max(1, prevCurrent);
      }
    }

    const longestDays = Math.max(prevLongest, currentDays);

    await admin.from("streaks").upsert(
      {
        user_id: userId,
        current_days: currentDays,
        longest_days: longestDays,
        last_active_date: today,
        freeze_count: freezeCount,
      },
      { onConflict: "user_id" },
    );

    return {
      currentDays,
      longestDays,
      freezeCount,
      lastActiveDate: today,
    };
  } catch {
    return fallback;
  }
}

export async function getUserXpSummary(userId: string): Promise<{
  totalXp: number;
  todayXp: number;
  dailyCap: number;
  capped: boolean;
  levelInfo: LevelInfo;
  streak: StreakSnapshot;
  recentEvents: Array<{
    id: string;
    type: string;
    amount: number;
    created_at: string;
  }>;
}> {
  const admin = createAdmin();
  const dayStart = tashkentDayStartIso();
  const emptyStreak: StreakSnapshot = {
    currentDays: 0,
    longestDays: 0,
    freezeCount: 1,
    lastActiveDate: null,
  };

  const { data: events, error } = await admin
    .from("xp_events")
    .select("id, type, amount, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return {
      totalXp: 0,
      todayXp: 0,
      dailyCap: DAILY_XP_CAP,
      capped: false,
      levelInfo: levelFromXp(0),
      streak: emptyStreak,
      recentEvents: [],
    };
  }

  const [{ data: userRow }, { data: todayRows }, { data: streakRow }] =
    await Promise.all([
      admin.from("users").select("total_xp").eq("id", userId).maybeSingle(),
      admin
        .from("xp_events")
        .select("amount")
        .eq("user_id", userId)
        .gte("created_at", dayStart),
      admin
        .from("streaks")
        .select("current_days, longest_days, freeze_count, last_active_date")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

  const todayXp = (todayRows ?? []).reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0,
  );
  const totalXp = Number(userRow?.total_xp ?? 0);

  const todayStr = tashkentDay(new Date());
  const lastDate =
    typeof streakRow?.last_active_date === "string"
      ? streakRow.last_active_date
      : null;
  const freezeCount =
    streakRow?.freeze_count != null ? Number(streakRow.freeze_count) : 1;
  const rawDays = Number(streakRow?.current_days ?? 0) || 0;
  const gap = lastDate ? dayDiff(lastDate, todayStr) : 99;
  const streakValid =
    lastDate === todayStr || gap === 1 || (gap === 2 && freezeCount > 0);

  return {
    totalXp,
    todayXp,
    dailyCap: DAILY_XP_CAP,
    capped: todayXp >= DAILY_XP_CAP,
    levelInfo: levelFromXp(totalXp),
    streak: {
      currentDays: streakValid ? rawDays : 0,
      longestDays: Number(streakRow?.longest_days ?? 0) || 0,
      freezeCount,
      lastActiveDate: lastDate,
    },
    recentEvents: events ?? [],
  };
}

export async function awardXpEvents(
  userId: string,
  requests: XpGrantRequest[],
  now = new Date(),
): Promise<XpAwardResult> {
  const admin = createAdmin();
  const empty: XpAwardResult = {
    awardedTotal: 0,
    awardedByType: {},
    totalXp: 0,
    todayXp: 0,
    dailyCap: DAILY_XP_CAP,
    capped: false,
    oldLevel: 1,
    newLevel: 1,
    leveledUp: false,
    levelInfo: levelFromXp(0),
  };

  if (requests.length === 0) return empty;

  try {
    const { data: userRow, error: userErr } = await admin
      .from("users")
      .select("total_xp")
      .eq("id", userId)
      .maybeSingle();

    if (userErr) return empty;

    const beforeTotal = Number(userRow?.total_xp ?? 0);
    const oldLevel = levelFromXp(beforeTotal).level;

    const dayStart = tashkentDayStartIso(now);
    const { data: todayRows } = await admin
      .from("xp_events")
      .select("amount")
      .eq("user_id", userId)
      .gte("created_at", dayStart);

    let runningToday = (todayRows ?? []).reduce(
      (sum, r) => sum + (Number(r.amount) || 0),
      0,
    );

    let awardedTotal = 0;
    const awardedByType: Partial<Record<XpEventType, number>> = {};
    let capped = runningToday >= DAILY_XP_CAP;

    for (const req of requests) {
      if (req.amount <= 0) continue;

      // Check idempotency before consuming cap
      const { data: existing } = await admin
        .from("xp_events")
        .select("id")
        .eq("user_id", userId)
        .eq("source_type", req.sourceType)
        .eq("source_id", req.sourceId)
        .maybeSingle();

      if (existing) continue;

      const capCheck = applyDailyCap(req.amount, runningToday, DAILY_XP_CAP);
      capped = capCheck.capped;
      if (capCheck.granted <= 0) continue;

      const { error: insErr } = await admin.from("xp_events").insert({
        user_id: userId,
        type: req.type,
        source_type: req.sourceType,
        source_id: req.sourceId,
        amount: capCheck.granted,
      });

      if (!insErr) {
        runningToday += capCheck.granted;
        awardedTotal += capCheck.granted;
        awardedByType[req.type] =
          (awardedByType[req.type] ?? 0) + capCheck.granted;
      }
    }

    const afterTotal = beforeTotal + awardedTotal;
    const levelInfo = levelFromXp(afterTotal);
    let streak: StreakSnapshot | undefined;

    if (awardedTotal > 0) {
      await admin
        .from("users")
        .update({ total_xp: afterTotal, xp_level: levelInfo.level })
        .eq("id", userId);
      const primarySource = requests[0]?.sourceType ?? "learning_activity";
      streak = await syncServerDailyStatsAndStreak(
        userId,
        awardedTotal,
        primarySource,
        now,
      );
      await addWeeklyLeaderboardXp(userId, awardedTotal, now);
    }

    return {
      awardedTotal,
      awardedByType,
      totalXp: afterTotal,
      todayXp: runningToday,
      dailyCap: DAILY_XP_CAP,
      capped,
      oldLevel,
      newLevel: levelInfo.level,
      leveledUp: levelInfo.level > oldLevel,
      levelInfo,
      streak,
    };
  } catch {
    return empty;
  }
}
