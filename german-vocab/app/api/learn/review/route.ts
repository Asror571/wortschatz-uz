import { eventSchema } from "@/lib/learning/schema";
import { currentUser, persistReview } from "@/lib/learning/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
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
    return Response.json(result, {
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
