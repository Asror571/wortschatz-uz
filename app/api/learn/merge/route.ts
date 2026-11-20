import { z } from "zod";
import { eventSchema } from "@/lib/learning/schema";
import { currentUser, persistReview } from "@/lib/learning/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 300000)
      return jsonError("invalid", 413);
    const parsed = z
      .object({ events: z.array(eventSchema).max(100) })
      .safeParse(await request.json());
    if (!parsed.success) return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `merge:${user.id}`, 30)))
      return jsonError("rateLimit", 429);
    const accepted: string[] = [];
    let deferred = false;
    // Old guest attempts for account-owned words are acknowledged without weakening existing account progress.
    for (const event of [...parsed.data.events].sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
    )) {
      const result = await persistReview(user.id, event, true);
      if (result.status === "daily_limit" || result.status === "conflict") {
        deferred = true;
        break;
      }
      if (result.status === "unpublished") {
        deferred = true;
        continue;
      }
      accepted.push(event.id);
    }
    return Response.json(
      { accepted, deferred },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
