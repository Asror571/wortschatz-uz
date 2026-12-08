import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { captureServerPostHogEvent } from "@/lib/analytics/posthog-server";
import { awardXpEvents } from "@/lib/xp/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security/request";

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

  const { clientEventId, lessonId, level, attemptId, platform, score, stars, xpEarned } =
    parsed.data;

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
      return NextResponse.json({ ok: true, persisted: "guest", duplicate: false });
    }
    if (!(await rateLimit(request, `lesson-progress:${user.id}`, 20))) {
      return jsonError("rateLimit", 429);
    }

    if (UUID_REGEX.test(lessonId)) {
      const admin = createAdmin();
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
    return NextResponse.json({ ok: true, persisted: "local", duplicate: false });
  }
}
