import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/learning/server";
import { awardXpEvents, getUserXpSummary } from "@/lib/xp/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const postXpSchema = z.object({
  type: z
    .enum([
      "new_word",
      "review_correct",
      "test_answer",
      "test_complete",
      "test_perfect",
      "daily_goal",
      "streak_7",
      "backfill",
    ])
    .default("test_complete"),
  sourceType: z.string().trim().min(1).max(60).default("learning_activity"),
  sourceId: z.string().trim().min(1).max(160),
  amount: z.number().int().min(1).max(100),
});

export async function GET(request: Request) {
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `xp-get:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }
    const summary = await getUserXpSummary(user.id);
    return NextResponse.json(summary, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("forbidden", 403);
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `xp-post:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }

    const parsed = postXpSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return jsonError("invalidInput", 400);
    }

    const result = await awardXpEvents(user.id, [
      {
        type: parsed.data.type,
        sourceType: parsed.data.sourceType,
        sourceId: parsed.data.sourceId,
        amount: parsed.data.amount,
      },
    ]);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
