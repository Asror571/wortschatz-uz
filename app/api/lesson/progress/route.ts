import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { captureServerPostHogEvent } from "@/lib/analytics/posthog-server";
import { awardXpEvents } from "@/lib/xp/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security/request";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return jsonError("unauthorized", 401);
    }
    if (!(await rateLimit(request, `roadmap-progress-get:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    const { data, error } = await admin
      .from("roadmap_lesson_progress")
      .select("lesson_id, best_score, stars, attempts, completed_at")
      .eq("user_id", user.id);
    if (error) throw error;

    const progress = Object.fromEntries(
      (data ?? []).map((row) => [
        row.lesson_id,
        {
          lessonId: row.lesson_id,
          bestScore: row.best_score,
          stars: row.stars as 0 | 1 | 2 | 3,
          attempts: row.attempts,
          completedAt: row.completed_at,
        },
      ]),
    );

    return NextResponse.json(
      { ok: true, progress },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const progressEventSchema = z.object({
  clientEventId: z.string().trim().min(4).max(128),
  lessonId: z.string().trim().min(1).max(128),
  level: z.string().trim().min(1).max(16).optional(),
  attemptId: z.string().trim().min(1).max(128).optional(),
  platform: z.enum(["web", "telegram_mini_app"]).optional(),
  score: z.number().int().min(0).max(100),
  stars: z.number().int().min(0).max(3),
  xpEarned: z.number().int().min(0).max(150),
  createdAt: z.string().optional(),
});

// Bounded in-memory idempotency guard for guest/non-DB replays in current worker
const MAX_SEEN_EVENTS = 5000;
const seenClientEvents = new Set<string>();

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return jsonError("origin", 403);
  }
  const ip = extractClientIp(request);
  if (!checkSlidingRateLimit(`lesson-progress-ip:${ip}`, 30, 60_000).allowed) {
    return jsonError("rateLimit", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = progressEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Noto‘g‘ri ma’lumot" },
      { status: 400 },
    );
  }

  const {
    clientEventId,
    lessonId,
    level,
    attemptId,
    platform,
    score,
    stars,
    xpEarned,
  } = parsed.data;

  if (seenClientEvents.has(clientEventId)) {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  if (seenClientEvents.size >= MAX_SEEN_EVENTS) {
    const oldest = seenClientEvents.values().next().value;
    if (oldest) seenClientEvents.delete(oldest);
  }
  seenClientEvents.add(clientEventId);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        ok: true,
        persisted: "guest",
        duplicate: false,
      });
    }
    if (!(await rateLimit(request, `lesson-progress:${user.id}`, 20))) {
      return jsonError("rateLimit", 429);
    }

    const admin = createAdmin();
    if (UUID_REGEX.test(lessonId)) {
      const upsertRes = await admin.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: lessonId,
          status: stars > 0 ? "completed" : "in_progress",
          score,
          attempts: 1,
          completed_at: stars > 0 ? new Date().toISOString() : null,
        },
        { onConflict: "user_id,lesson_id" },
      );
      if (upsertRes.error) {
        throw upsertRes.error;
      }
    } else {
      // Roadmap lessons (e.g. "a0-u1-l1") aren't rows in public.lessons, so they
      // live in their own table instead of public.lesson_progress. Merge with
      // the existing best score/stars/attempts rather than overwrite, since the
      // client only sends the latest attempt's result.
      const { data: existing } = await admin
        .from("roadmap_lesson_progress")
        .select("best_score, stars, attempts, completed_at")
        .eq("user_id", user.id)
        .eq("lesson_id", lessonId)
        .maybeSingle();

      const nextBestScore = Math.max(existing?.best_score ?? 0, score);
      const nextStars = Math.max(existing?.stars ?? 0, stars);
      const nextCompletedAt =
        stars > 0 ? new Date().toISOString() : (existing?.completed_at ?? null);

      const upsertRes = await admin.from("roadmap_lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: lessonId,
          best_score: nextBestScore,
          stars: nextStars,
          attempts: (existing?.attempts ?? 0) + 1,
          completed_at: nextCompletedAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" },
      );
      if (upsertRes.error) {
        throw upsertRes.error;
      }
    }

    let awardResult = null;
    if (xpEarned > 0) {
      awardResult = await awardXpEvents(user.id, [
        {
          type: score >= 100 ? "test_perfect" : "test_complete",
          sourceType: "lesson_complete",
          sourceId: clientEventId,
          amount: Math.min(60, xpEarned),
        },
      ]);
    }

    void captureServerPostHogEvent({
      distinctId: user.id,
      event: "lesson_completed",
      idempotencyKey: `lesson_completed:${attemptId || clientEventId}`,
      cookieHeader: request.headers.get("cookie"),
      platform,
      properties: {
        lesson_id: lessonId,
        ...(level ? { level } : {}),
        ...(attemptId ? { attempt_id: attemptId } : {}),
        score,
        stars,
        offline: false,
      },
    });

    return NextResponse.json({
      ok: true,
      persisted: "account",
      duplicate: false,
      totalXp: awardResult?.totalXp,
      streak: awardResult?.streak,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      persisted: "local",
      duplicate: false,
    });
  }
}
