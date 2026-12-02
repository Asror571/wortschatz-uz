import { createAdmin } from "@/lib/supabase/admin";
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
};

export async function getUserXpSummary(userId: string): Promise<{
  totalXp: number;
  todayXp: number;
  dailyCap: number;
  capped: boolean;
  levelInfo: LevelInfo;
  recentEvents: Array<{
    id: string;
    type: string;
    amount: number;
    created_at: string;
  }>;
}> {
  const admin = createAdmin();
  const dayStart = tashkentDayStartIso();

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
      recentEvents: [],
    };
  }

  const { data: userRow } = await admin
    .from("users")
    .select("total_xp")
    .eq("id", userId)
    .maybeSingle();

  const { data: todayRows } = await admin
    .from("xp_events")
    .select("amount")
    .eq("user_id", userId)
    .gte("created_at", dayStart);

  const todayXp = (todayRows ?? []).reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0,
  );
  const totalXp = Number(userRow?.total_xp ?? 0);

  return {
    totalXp,
    todayXp,
    dailyCap: DAILY_XP_CAP,
    capped: todayXp >= DAILY_XP_CAP,
    levelInfo: levelFromXp(totalXp),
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
    };
  } catch {
    return empty;
  }
}
