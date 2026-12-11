import { z } from "zod";
import { currentUser } from "@/lib/learning/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { practiceModes } from "@/lib/games/core";

const bodySchema = z.object({
  mode: z.enum(practiceModes),
  correct: z.number().int().min(0),
  total: z.number().int().min(1),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 1000)
      return jsonError("invalid", 413);
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success || parsed.data.correct > parsed.data.total)
      return jsonError("invalid", 400);
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `game-log:${user.id}`, 60)))
      return jsonError("rateLimit", 429);
    const admin = createAdmin();
    await admin.from("game_activity_log").insert({
      user_id: user.id,
      mode: parsed.data.mode,
      correct: parsed.data.correct,
      total: parsed.data.total,
    });
    return Response.json(
      { status: "logged" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
