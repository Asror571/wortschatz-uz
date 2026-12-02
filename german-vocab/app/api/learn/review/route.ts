import { eventSchema } from "@/lib/learning/schema";
import { currentUser, persistReview } from "@/lib/learning/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { XP_RULES } from "@/lib/xp/config";
import { awardXpEvents } from "@/lib/xp/server";
import { tashkentDay } from "@/lib/srs";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 10000)
      return jsonError("invalid", 413);
    const parsed = eventSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `review:${user.id}`, 120)))
      return jsonError("rateLimit", 429);
    const result = await persistReview(user.id, parsed.data);
    let xp = null;
    if (result.status === "saved" && "correct" in result && result.correct) {
      const day = tashkentDay(new Date());
      const isFirstSeen =
        result.state &&
        result.state.first_seen_at === result.state.last_reviewed_at;
      xp = await awardXpEvents(user.id, [
        isFirstSeen
          ? {
              type: "new_word",
              sourceType: "new_word",
              sourceId: parsed.data.word_id,
              amount: XP_RULES.NEW_WORD,
            }
          : {
              type: "review_correct",
              sourceType: "review",
              sourceId: `${parsed.data.word_id}:${day}`,
              amount: XP_RULES.REVIEW_CORRECT,
            },
      ]);
    }
    return Response.json(
      { ...result, xp },
      {
      status:
        result.status === "daily_limit"
          ? 429
          : result.status === "unpublished"
            ? 404
            : result.status === "conflict"
              ? 409
              : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
