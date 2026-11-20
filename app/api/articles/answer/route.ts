import { z } from "zod";
import { articleEventSchema } from "@/lib/articles/schema";
import { persistArticle } from "@/lib/articles/server";
import { currentUser } from "@/lib/learning/server";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const parsed = z
      .object({ session_id: z.uuid(), event: articleEventSchema })
      .safeParse(await request.json());
    if (!parsed.success) return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `article-answer:${user.id}`, 180)))
      return jsonError("rateLimit", 429);
    return Response.json(
      await persistArticle(user.id, parsed.data.event, parsed.data.session_id),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
