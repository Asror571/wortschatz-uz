import { z } from "zod";
import { gameModeSchema } from "@/lib/articles/schema";
import { startArticleGame } from "@/lib/articles/server";
import { currentUser } from "@/lib/learning/server";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const parsed = z
      .object({ mode: gameModeSchema })
      .safeParse(await request.json());
    if (!parsed.success) return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `article-start:${user.id}`, 20)))
      return jsonError("rateLimit", 429);
    const game = await startArticleGame(user.id, parsed.data.mode);
    if (!game) return jsonError("empty", 409);
    return Response.json(
      {
        game,
        remaining_ms: game.ends_at
          ? Math.max(0, Date.parse(game.ends_at) - Date.now())
          : null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
