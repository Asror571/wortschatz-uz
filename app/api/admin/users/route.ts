import { NextResponse } from "next/server";
import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { tashkentDay } from "@/lib/srs";
import { levelFromXp } from "@/lib/xp/config";
import { awardXpEvents } from "@/lib/xp/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const patchSchema = z.object({
  userId: z.string().uuid(),
  role: z
    .enum(["learner", "editor", "reviewer", "admin", "super_admin"])
    .optional(),
  is_blocked: z.boolean().optional(),
  display_name: z.string().trim().min(1).max(120).optional(),
  grantXp: z.number().int().min(5).max(500).optional(),
  grantFreeze: z.number().int().min(1).max(5).optional(),
});

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "super_admin";
}

function normalizePhone(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("+")) return trimmed;
  if (/^\d{9,15}$/.test(trimmed)) return `+${trimmed}`;
  return trimmed;
}

function recentTashkentDays(count: number, now = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(tashkentDay(new Date(now.getTime() - i * 86_400_000)));
  }
  return days;
}

function dayDiff(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00Z`);
  const b = Date.parse(`${toDay}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86_400_000);
}

export async function GET(request: Request) {
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }

  try {
    const admin = createAdmin();
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const provider = url.searchParams.get("provider") ?? "all";
    const roleFilter = url.searchParams.get("role") ?? "all";
    const onboardingFilter = url.searchParams.get("onboarding") ?? "all";
    const segment = url.searchParams.get("segment") ?? "all";
    const sort = url.searchParams.get("sort") ?? "newest";

    const now = new Date();
    const today = tashkentDay(now);
    const last14Days = recentTashkentDays(14, now);
    const start14d = last14Days[0];
    const start7d = tashkentDay(new Date(now.getTime() - 6 * 86_400_000));

    const [
      usersRes,
      authUsersRes,
      profilesRes,
      streaksRes,
      lessonsRes,
      stats14dRes,
      wordsRes,
      auditRes,
      reportsRes,
      featuresRes,
      essaysCountRes,
      notificationLogsRes,
    ] = await Promise.all([
      admin
        .from("users")
        .select(
          "id,display_name,email,username,telegram_id,auth_provider,role,avatar_url,is_blocked,total_xp,xp_level,created_at",
        )
        .order("created_at", { ascending: false })
        .limit(500),
      admin.auth.admin.listUsers({ page: 1, perPage: 1000 }).catch(() => ({
        data: { users: [] },
      })),
      admin
        .from("profiles")
        .select(
          "id,display_name,goal,cefr_level,daily_goal_minutes,reminder_time,onboarding_completed",
        )
        .limit(500),
      admin
        .from("streaks")
        .select(
          "user_id,current_days,longest_days,last_active_date,freeze_count",
        )
        .limit(500),
      admin
        .from("lesson_progress")
        .select("user_id,status")
        .eq("status", "completed")
        .limit(2000),
      admin
        .from("daily_stats")
        .select("user_id,date,xp")
        .gte("date", start14d)
        .limit(3000),
      admin
        .from("words")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      admin
        .from("audit_log")
        .select("id,actor_id,table_name,row_id,operation,created_at")
        .order("created_at", { ascending: false })
        .limit(25),
      Promise.resolve(
        admin
          .from("reports")
          .select("id,reason,comment,status,created_at")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(10),
      ).catch(() => ({ data: [] })),
      Promise.resolve(
        admin
          .from("feature_requests")
          .select("id,title_uz,status,votes_count,created_at")
          .order("votes_count", { ascending: false })
          .limit(8),
      ).catch(() => ({ data: [] })),
      Promise.resolve(
        admin.from("essays").select("id", { count: "exact", head: true }),
      ).catch(() => ({ count: 0 })),
      Promise.resolve(
        admin
          .from("notification_log")
          .select(
            "id,user_id,type,variant,status,sent_at,clicked_at,returned_at,error_code",
          )
          .order("sent_at", { ascending: false })
          .limit(100),
      ).catch(() => ({ data: [] })),
    ]);

    const authMap = new Map<
      string,
      {
        phone: string | null;
        email: string | null;
        username: string | null;
        lastSignInAt: string | null;
        createdAt: string | null;
        provider: string | null;
        fullName: string | null;
      }
    >();

    const normalizeUsername = (raw?: unknown): string | null => {
      if (typeof raw !== "string") return null;
      const cleaned = raw.replace(/^@+/, "").trim();
      return cleaned.length > 0 ? cleaned : null;
    };

    for (const au of authUsersRes?.data?.users ?? []) {
      const meta = (au.user_metadata ?? {}) as Record<string, unknown>;
      const appMeta = (au.app_metadata ?? {}) as Record<string, unknown>;
      authMap.set(au.id, {
        phone: normalizePhone(
          au.phone ??
            (typeof meta.phone === "string" ? meta.phone : null) ??
            (typeof meta.phone_number === "string"
              ? meta.phone_number
              : null) ??
            (typeof meta.telegram_phone === "string"
              ? meta.telegram_phone
              : null),
        ),
        email: au.email ?? null,
        username:
          normalizeUsername(meta.telegram_username) ??
          normalizeUsername(meta.username) ??
          normalizeUsername(meta.user_name) ??
          normalizeUsername(meta.preferred_username),
        lastSignInAt: au.last_sign_in_at ?? null,
        createdAt: au.created_at ?? null,
        provider:
          typeof appMeta.provider === "string" ? appMeta.provider : null,
        fullName:
          typeof meta.full_name === "string"
            ? meta.full_name
            : typeof meta.name === "string"
              ? meta.name
              : null,
      });
    }

    const profileMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
    const streakMap = new Map(
      (streaksRes.data ?? []).map((s) => [s.user_id, s]),
    );
    const completedLessonsByUser = new Map<string, number>();
    for (const lp of lessonsRes.data ?? []) {
      completedLessonsByUser.set(
        lp.user_id,
        (completedLessonsByUser.get(lp.user_id) ?? 0) + 1,
      );
    }

    type BaseUserRow = {
      id: string;
      display_name: string | null;
      email: string | null;
      username: string | null;
      telegram_id: number | null;
      auth_provider: string;
      role: string;
      avatar_url: string | null;
      is_blocked: boolean;
      total_xp?: number | null;
      xp_level?: number | null;
      created_at: string;
    };

    const userById = new Map<string, BaseUserRow>();
    for (const row of (usersRes.data ?? []) as BaseUserRow[]) {
      userById.set(row.id, row);
    }

    // Ensure auth users without public.users rows also appear in admin overview
    for (const [id, au] of authMap.entries()) {
      if (!userById.has(id)) {
        userById.set(id, {
          id,
          display_name: au.fullName,
          email: au.email,
          username: au.username,
          telegram_id: null,
          auth_provider: au.phone ? "phone" : (au.provider ?? "email"),
          role: "learner",
          avatar_url: null,
          is_blocked: false,
          total_xp: 0,
          xp_level: 1,
          created_at: au.createdAt ?? new Date().toISOString(),
        });
      }
    }

    // Best-effort backfill of missing Telegram @username via Telegram Bot getChat API
    const tgBackfillMap = new Map<number, string>();
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (botToken) {
      const missingTgIds = Array.from(userById.values())
        .filter((u) => {
          const au = authMap.get(u.id);
          return Boolean(
            u.telegram_id && !normalizeUsername(u.username) && !au?.username,
          );
        })
        .map((u) => u.telegram_id as number)
        .slice(0, 15);

      if (missingTgIds.length > 0) {
        await Promise.allSettled(
          missingTgIds.map(async (tgId) => {
            try {
              const res = await fetch(
                `https://api.telegram.org/bot${botToken}/getChat?chat_id=${encodeURIComponent(String(tgId))}`,
                { signal: AbortSignal.timeout(1800) },
              );
              if (!res.ok) return;
              const json = (await res.json()) as {
                ok?: boolean;
                result?: { username?: string };
              };
              const uname = normalizeUsername(json.result?.username);
              if (uname) {
                tgBackfillMap.set(tgId, uname);
                const matchedRow = Array.from(userById.values()).find(
                  (r) => r.telegram_id === tgId,
                );
                if (matchedRow) {
                  await admin
                    .from("users")
                    .update({
                      username: uname
                        .replace(/[^a-zA-Z0-9_]/g, "_")
                        .toLowerCase()
                        .slice(0, 30),
                    })
                    .eq("id", matchedRow.id);
                }
              }
            } catch {
              // ignore timeout or unreachable chat
            }
          }),
        );
      }
    }

    const enrichedAll = Array.from(userById.values())
      .map((u) => {
        const au = authMap.get(u.id);
        const prof = profileMap.get(u.id);
        const st = streakMap.get(u.id);
        const totalXp = Number(u.total_xp ?? 0) || 0;
        const level = Number(u.xp_level ?? 0) || levelFromXp(totalXp).level;
        const phone = au?.phone ?? null;
        const resolvedUsername =
          normalizeUsername(u.username) ??
          au?.username ??
          (u.telegram_id ? (tgBackfillMap.get(u.telegram_id) ?? null) : null);
        const effectiveProvider =
          phone && u.auth_provider === "email"
            ? "phone"
            : u.auth_provider || (phone ? "phone" : "email");

        return {
          id: u.id,
          display_name:
            u.display_name ?? prof?.display_name ?? au?.fullName ?? null,
          email: u.email ?? au?.email ?? null,
          phone,
          username: resolvedUsername,
          telegram_id: u.telegram_id,
          auth_provider: effectiveProvider,
          role: u.role,
          avatar_url: u.avatar_url,
          is_blocked: Boolean(u.is_blocked),
          created_at: u.created_at,
          last_sign_in_at: au?.lastSignInAt ?? null,
          onboarding: {
            completed: Boolean(prof?.onboarding_completed),
            goal: prof?.goal ?? null,
            cefrLevel: prof?.cefr_level ?? null,
            dailyGoalMinutes: prof?.daily_goal_minutes ?? null,
            reminderTime: prof?.reminder_time ?? null,
          },
          xp: {
            totalXp,
            level,
          },
          streak: {
            currentDays: Number(st?.current_days ?? 0) || 0,
            longestDays: Number(st?.longest_days ?? 0) || 0,
            freezeCount: st?.freeze_count != null ? Number(st.freeze_count) : 1,
            lastActiveDate: st?.last_active_date ?? null,
          },
          completedLessons: completedLessonsByUser.get(u.id) ?? 0,
        };
      })
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

    const cleanQ = q.replace(/^@+/, "");
    const filteredUsers = enrichedAll
      .filter((u) => {
        if (provider !== "all" && u.auth_provider !== provider) return false;
        if (roleFilter !== "all" && u.role !== roleFilter) return false;
        if (onboardingFilter === "completed" && !u.onboarding.completed)
          return false;
        if (onboardingFilter === "pending" && u.onboarding.completed)
          return false;

        if (segment === "has_phone" && !u.phone) return false;
        if (segment === "has_tg_username" && !u.username) return false;
        if (segment === "active_xp" && u.xp.totalXp <= 0) return false;
        if (segment === "pending_onboarding" && u.onboarding.completed)
          return false;
        if (segment === "churn_risk") {
          const last = u.streak.lastActiveDate;
          const inactiveDays = last ? dayDiff(last, today) : 999;
          const hadEngagement = u.xp.totalXp > 0 || u.onboarding.completed;
          if (!hadEngagement || inactiveDays < 3) return false;
        }

        if (!q) return true;
        const hay =
          `${u.display_name ?? ""} ${u.email ?? ""} ${u.phone ?? ""} ${u.username ? `@${u.username} ${u.username}` : ""} ${u.telegram_id ?? ""} ${u.onboarding.goal ?? ""} ${u.onboarding.cefrLevel ?? ""}`.toLowerCase();
        return hay.includes(q) || (cleanQ ? hay.includes(cleanQ) : false);
      })
      .sort((a, b) => {
        if (sort === "xp") return b.xp.totalXp - a.xp.totalXp;
        if (sort === "streak")
          return b.streak.currentDays - a.streak.currentDays;
        if (sort === "lessons") return b.completedLessons - a.completedLessons;
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      });

    const levelCounts: Record<string, number> = {};
    const goalCounts: Record<string, number> = {};
    const providerCounts: Record<string, number> = {};
    const dailySignupMap = new Map<string, number>();

    let totalXpSum = 0;
    let streakSum = 0;
    let completedLessonsTotal = 0;
    let phoneUsers = 0;
    let onboardedCount = 0;
    let activatedUsers = 0;
    let retainedUsers = 0;
    let churnRiskUsers = 0;

    const statsRows = (stats14dRes.data ?? []) as Array<{
      user_id: string;
      date: string;
      xp: number;
    }>;
    const activeTodaySet = new Set<string>();
    const active7dSet = new Set<string>();
    const activeDaysCountByUser = new Map<string, number>();
    const dailyActivityMap = new Map<
      string,
      { activeSet: Set<string>; xp: number }
    >();

    for (const day of last14Days) {
      dailyActivityMap.set(day, { activeSet: new Set<string>(), xp: 0 });
    }

    for (const row of statsRows) {
      if (row.date === today) activeTodaySet.add(row.user_id);
      if (row.date >= start7d) {
        active7dSet.add(row.user_id);
        activeDaysCountByUser.set(
          row.user_id,
          (activeDaysCountByUser.get(row.user_id) ?? 0) + 1,
        );
      }
      const bucket = dailyActivityMap.get(row.date);
      if (bucket) {
        bucket.activeSet.add(row.user_id);
        bucket.xp += Number(row.xp ?? 0) || 0;
      }
    }

    for (const u of enrichedAll) {
      totalXpSum += u.xp.totalXp;
      streakSum += u.streak.currentDays;
      completedLessonsTotal += u.completedLessons;
      if (u.phone) phoneUsers += 1;
      if (u.onboarding.completed) onboardedCount += 1;
      if (u.xp.totalXp > 0 || u.completedLessons > 0) activatedUsers += 1;
      if (
        u.streak.longestDays >= 2 ||
        (activeDaysCountByUser.get(u.id) ?? 0) >= 2
      ) {
        retainedUsers += 1;
      }
      const lastActive = u.streak.lastActiveDate;
      const gap = lastActive ? dayDiff(lastActive, today) : 999;
      if ((u.xp.totalXp > 0 || u.onboarding.completed) && gap >= 3) {
        churnRiskUsers += 1;
      }

      const lvl = u.onboarding.cefrLevel ?? "Belgilanmagan";
      levelCounts[lvl] = (levelCounts[lvl] ?? 0) + 1;

      const goal = u.onboarding.goal ?? "Belgilanmagan";
      goalCounts[goal] = (goalCounts[goal] ?? 0) + 1;

      providerCounts[u.auth_provider] =
        (providerCounts[u.auth_provider] ?? 0) + 1;

      const signupDay = tashkentDay(new Date(u.created_at));
      dailySignupMap.set(signupDay, (dailySignupMap.get(signupDay) ?? 0) + 1);
    }

    const dailySignups = last14Days.map((date) => ({
      date,
      count: dailySignupMap.get(date) ?? 0,
    }));

    const dailySeries = last14Days.map((date) => {
      const activity = dailyActivityMap.get(date);
      return {
        date,
        signups: dailySignupMap.get(date) ?? 0,
        activeUsers: activity?.activeSet.size ?? 0,
        xp: activity?.xp ?? 0,
      };
    });

    const topLearners = [...enrichedAll]
      .sort((a, b) => b.xp.totalXp - a.xp.totalXp)
      .slice(0, 5)
      .map((u) => ({
        id: u.id,
        display_name: u.display_name,
        username: u.username,
        phone: u.phone,
        xp: u.xp.totalXp,
        streak: u.streak.currentDays,
        cefrLevel: u.onboarding.cefrLevel,
      }));

    const activeToday = activeTodaySet.size;
    const active7d = active7dSet.size;
    const stickyRate =
      active7d > 0 ? Math.round((activeToday / active7d) * 100) : 0;

    const openReports = (reportsRes?.data ?? []) as Array<{
      id: string;
      reason: string;
      comment: string | null;
      status: string;
      created_at: string;
    }>;
    const featureRequests = (featuresRes?.data ?? []) as Array<{
      id: string;
      title_uz: string;
      status: string;
      votes_count: number;
      created_at: string;
    }>;

    const kpis = {
      totalUsers: enrichedAll.length,
      activeToday,
      active7d,
      stickyRate,
      phoneUsers,
      telegramUsers: enrichedAll.filter(
        (u) => u.auth_provider === "telegram" || !!u.username,
      ).length,
      googleUsers: enrichedAll.filter((u) => u.auth_provider === "google")
        .length,
      emailUsers: enrichedAll.filter((u) => u.auth_provider === "email").length,
      onboardedCount,
      pendingOnboardingCount: enrichedAll.length - onboardedCount,
      activatedUsers,
      retainedUsers,
      churnRiskUsers,
      blockedUsers: enrichedAll.filter((u) => u.is_blocked).length,
      publishedWords: wordsRes.count ?? 0,
      totalXpSum,
      avgStreak:
        enrichedAll.length > 0
          ? Math.round((streakSum / enrichedAll.length) * 10) / 10
          : 0,
      completedLessonsTotal,
      openReportsCount: openReports.length,
      essaysCount: essaysCountRes?.count ?? 0,
      featureRequestsCount: featureRequests.length,
    };

    const notifRows = ((notificationLogsRes as { data?: unknown[] } | null)
      ?.data ?? []) as Array<{
      id: string;
      user_id: string;
      type: string;
      variant: number;
      status: string;
      sent_at: string;
      clicked_at: string | null;
      returned_at: string | null;
      error_code: string | null;
    }>;

    const notifDelivered = notifRows.filter((n) =>
      ["delivered", "clicked"].includes(n.status),
    ).length;
    const notifClicked = notifRows.filter(
      (n) => n.status === "clicked" || Boolean(n.clicked_at),
    ).length;
    const notifReturned = notifRows.filter((n) =>
      Boolean(n.returned_at),
    ).length;
    const notifBlocked = notifRows.filter((n) => n.status === "blocked").length;
    const notifFailed = notifRows.filter((n) => n.status === "failed").length;
    const notifByType: Record<string, number> = {};
    for (const n of notifRows) {
      notifByType[n.type] = (notifByType[n.type] ?? 0) + 1;
    }

    return NextResponse.json(
      {
        kpis,
        analytics: {
          levelCounts,
          goalCounts,
          providerCounts,
          dailySignups,
          dailySeries,
          topLearners,
          funnel: {
            registered: enrichedAll.length,
            onboarded: onboardedCount,
            activated: activatedUsers,
            retained: retainedUsers,
          },
          notifications: {
            total: notifRows.length,
            delivered: notifDelivered,
            clicked: notifClicked,
            returned: notifReturned,
            blocked: notifBlocked,
            failed: notifFailed,
            ctrPct:
              notifDelivered > 0
                ? Math.round((notifClicked / notifDelivered) * 100)
                : 0,
            returnPct:
              notifDelivered > 0
                ? Math.round((notifReturned / notifDelivered) * 100)
                : 0,
            byType: notifByType,
            recentLogs: notifRows.slice(0, 20),
          },
        },
        feedback: {
          openReports,
          featureRequests,
        },
        users: filteredUsers,
        auditLogs: auditRes.data ?? [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }
  if (
    !(await rateLimit(request, `admin-users-patch:${identity.user.id}`, 40))
  ) {
    return jsonError("rateLimit", 429);
  }

  try {
    const body = patchSchema.parse(await request.json());
    if (body.userId === identity.user.id && body.is_blocked === true) {
      return jsonError("cannot_block_self", 400);
    }
    if (body.role !== undefined && body.userId === identity.user.id) {
      return jsonError("cannot_change_own_role", 400);
    }

    const admin = createAdmin();
    const { data: targetCurrent } = await admin
      .from("users")
      .select("role")
      .eq("id", body.userId)
      .maybeSingle();

    const targetIsSuper = targetCurrent?.role === "super_admin";
    const grantingSuper = body.role === "super_admin";
    if ((targetIsSuper || grantingSuper) && identity.role !== "super_admin") {
      return jsonError("forbidden", 403);
    }

    const updates: Record<string, unknown> = {};
    if (body.role !== undefined) updates.role = body.role;
    if (body.is_blocked !== undefined) updates.is_blocked = body.is_blocked;
    if (body.display_name !== undefined)
      updates.display_name = body.display_name;

    let updatedRow: Record<string, unknown> | null = null;
    if (Object.keys(updates).length > 0) {
      const { data, error } = await admin
        .from("users")
        .update(updates)
        .eq("id", body.userId)
        .select(
          "id,display_name,email,username,telegram_id,auth_provider,role,avatar_url,is_blocked,total_xp,created_at",
        )
        .single();
      if (error || !data) return jsonError("update_failed", 400);
      updatedRow = data;
    }

    if (body.grantXp) {
      await awardXpEvents(body.userId, [
        {
          type: "backfill",
          sourceType: "admin_grant",
          sourceId: `admin:${body.userId}:${Date.now()}`,
          amount: body.grantXp,
        },
      ]);
      updates.granted_xp = body.grantXp;
    }

    if (body.grantFreeze) {
      const { data: stRow } = await admin
        .from("streaks")
        .select("current_days, longest_days, last_active_date, freeze_count")
        .eq("user_id", body.userId)
        .maybeSingle();
      const nextFreeze =
        (Number(stRow?.freeze_count ?? 1) || 0) + body.grantFreeze;
      await admin.from("streaks").upsert(
        {
          user_id: body.userId,
          current_days: Number(stRow?.current_days ?? 0) || 0,
          longest_days: Number(stRow?.longest_days ?? 0) || 0,
          last_active_date: stRow?.last_active_date ?? null,
          freeze_count: nextFreeze,
        },
        { onConflict: "user_id" },
      );
      updates.granted_freeze = body.grantFreeze;
    }

    await admin.from("audit_log").insert({
      actor_id: UUID_REGEX.test(identity.user.id) ? identity.user.id : null,
      table_name: "users",
      row_id: body.userId,
      operation: "UPDATE",
      new_data: updates,
    });

    return NextResponse.json({ ok: true, user: updatedRow });
  } catch {
    return jsonError("invalid_request", 400);
  }
}
