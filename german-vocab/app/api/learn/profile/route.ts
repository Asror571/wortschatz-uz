import { currentUser } from "@/lib/learning/server";
import {
  onboardingInputSchema,
  learningProfileSchema,
} from "@/lib/onboarding/schema";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const payload = onboardingInputSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!payload.success) return jsonError("validation", 400);
  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, "learning-profile", 30)))
      return jsonError("rateLimit", 429);
    const { purpose, level, daily_goal, topic_ids } = payload.data;
    const { data, error } = await client.rpc("save_learning_profile", {
      p_purpose: purpose,
      p_level: level,
      p_daily_goal: daily_goal,
      p_topic_ids: topic_ids,
    });
    if (error) return jsonError("saveError", 400);
    return Response.json(
      { profile: learningProfileSchema.parse(data) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
