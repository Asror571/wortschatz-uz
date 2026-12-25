import { NextResponse } from "next/server";
import { staffIdentity } from "@/lib/admin/access";
import { jsonError } from "@/lib/auth/http";

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "super_admin";
}

function dayGap(from: string | null, now: Date): number {
  if (!from) return Infinity;
  const ms = now.getTime() - Date.parse(from);
  return Number.isFinite(ms) ? Math.floor(ms / 86_400_000) : Infinity;
}

export async function GET(request: Request) {
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }

  try {
    const admin = identity.client;
    const [botUsersRes, usersRes, profilesRes] = await Promise.all([
      admin
        .from("bot_users")
        .select(
          "telegram_id,username,first_name,source,goal,first_command,last_command,start_count,first_seen_at,last_seen_at",
        )
        .order("first_seen_at", { ascending: false })
        .limit(2000),
      admin
        .from("users")
        .select("id,telegram_id,notifications_enabled,created_at")
        .not("telegram_id", "is", null)
        .limit(5000),
      admin.from("profiles").select("id,goal,cefr_level"),
    ]);

    const userByTelegramId = new Map(
      (usersRes.data ?? []).map((u) => [u.telegram_id as number, u]),
    );
    const profileById = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));

    const now = new Date();
    const rows = (botUsersRes.data ?? []).map((b) => {
      const linkedUser = userByTelegramId.get(b.telegram_id);
      const profile = linkedUser ? profileById.get(linkedUser.id) : undefined;
      const inactiveDays = dayGap(b.last_seen_at, now);
      return {
        telegramId: b.telegram_id,
        username: b.username,
        firstName: b.first_name,
        source: b.source ?? "organik",
        firstCommand: b.first_command,
        lastCommand: b.last_command,
        startCount: b.start_count,
        firstSeenAt: b.first_seen_at,
        lastSeenAt: b.last_seen_at,
        linked: Boolean(linkedUser),
        goal: b.goal ?? profile?.goal ?? null,
        cefrLevel: profile?.cefr_level ?? null,
        activeToday: inactiveDays <= 0,
        active7d: inactiveDays <= 7,
        churned: inactiveDays > 14,
      };
    });

    const bySource: Record<string, number> = {};
    const byLevel: Record<string, number> = {};
    const byGoal: Record<string, number> = {};
    let linkedCount = 0;
    let active7dCount = 0;
    let churnedCount = 0;

    for (const r of rows) {
      bySource[r.source] = (bySource[r.source] ?? 0) + 1;
      byLevel[r.cefrLevel ?? "Belgilanmagan"] =
        (byLevel[r.cefrLevel ?? "Belgilanmagan"] ?? 0) + 1;
      byGoal[r.goal ?? "Belgilanmagan"] =
        (byGoal[r.goal ?? "Belgilanmagan"] ?? 0) + 1;
      if (r.linked) linkedCount += 1;
      if (r.active7d) active7dCount += 1;
      if (r.churned) churnedCount += 1;
    }

    return NextResponse.json(
      {
        kpis: {
          total: rows.length,
          linked: linkedCount,
          unlinked: rows.length - linkedCount,
          active7d: active7dCount,
          churned: churnedCount,
        },
        bySource,
        byLevel,
        byGoal,
        rows,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
