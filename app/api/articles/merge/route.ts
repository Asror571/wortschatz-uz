import { z } from "zod";
import { articleEventSchema } from "@/lib/articles/schema";
import { persistArticle } from "@/lib/articles/server";
import { currentUser } from "@/lib/learning/server";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const parsed = z
      .object({ events: z.array(articleEventSchema).max(100) })
      .safeParse(await request.json());
    if (!parsed.success) return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `article-merge:${user.id}`, 30)))
      return jsonError("rateLimit", 429);
    const accepted: string[] = [];
    let deferred = false;
    for (const event of [...parsed.data.events].sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
    )) {
      const result = await persistArticle(user.id, event, null, true);
      if (result.status === "daily_limit" || result.status === "conflict") {
        deferred = true;
        break;
      }
      if (result.status === "unavailable") {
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
