import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/learning/server";
import { awardXpEvents, getUserXpSummary } from "@/lib/xp/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const MAX_AMOUNT_BY_TYPE = {
  new_word: 10,
  review_correct: 10,
  test_answer: 15,
  test_complete: 50,
  test_perfect: 25,
  daily_goal: 20,
  streak_7: 30,
} as const;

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
    ])
    .default("test_complete"),
  sourceType: z.string().trim().min(1).max(60).default("learning_activity"),
  sourceId: z.string().trim().min(3).max(160),
  amount: z.number().int().min(1).max(50),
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
    if (!(await rateLimit(request, `xp-post:${user.id}`, 15))) {
      return jsonError("rateLimit", 429);
    }

    const parsed = postXpSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return jsonError("invalidInput", 400);
    }

    const cappedAmount = Math.min(
      parsed.data.amount,
      MAX_AMOUNT_BY_TYPE[parsed.data.type],
    );

    const result = await awardXpEvents(user.id, [
      {
        type: parsed.data.type,
        sourceType: parsed.data.sourceType,
        sourceId: parsed.data.sourceId,
        amount: cappedAmount,
      },
    ]);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
