import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { jsonError } from "@/lib/auth/http";
export async function GET(request: Request) {
  try {
    const identity = await staffIdentity(request);
    if (!identity) return jsonError("forbidden", 403);
    const id = z
      .uuid()
      .safeParse(new URL(request.url).searchParams.get("word"));
    if (!id.success) return jsonError("invalid", 400);
    const { data, error } = await identity.client
      .from("words")
      .select("audio_word_url")
      .eq("id", id.data)
      .single();
    if (error || !data?.audio_word_url) return jsonError("unavailable", 404);
    const result = await identity.client.storage
      .from("vocabulary-audio")
      .createSignedUrl(data.audio_word_url, 60);
    if (result.error) return jsonError("unavailable", 404);
    return Response.json(
      { url: result.data.signedUrl },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
