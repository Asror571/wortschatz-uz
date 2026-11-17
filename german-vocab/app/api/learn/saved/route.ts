import { z } from "zod";
import { currentUser } from "@/lib/learning/server";
import { sameOrigin, jsonError, rateLimit } from "@/lib/auth/http";
const input = z.object({
  word_ids: z.array(z.uuid()).min(1).max(1000),
  saved: z.boolean(),
});
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("validation", 400);
  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, "saved-words", 60)))
      return jsonError("rateLimit", 429);
    const ids = [...new Set(parsed.data.word_ids)];
    if (parsed.data.saved) {
      const visible = await client
        .from("words")
        .select("id")
        .in("id", ids)
        .eq("status", "published");
      if (visible.error) return jsonError("unavailable", 503);
      if (visible.data.length !== ids.length)
        return jsonError("unpublished", 400);
      const result = await client.from("saved_words").upsert(
        ids.map((word_id) => ({ word_id, user_id: user.id })),
        { ignoreDuplicates: true },
      );
      if (result.error) return jsonError("unavailable", 503);
    } else {
      const result = await client
        .from("saved_words")
        .delete()
        .eq("user_id", user.id)
        .in("word_id", ids);
      if (result.error) return jsonError("unavailable", 503);
    }
    return Response.json(
      { saved: parsed.data.saved, word_ids: ids },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
