import { z } from "zod";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/auth/http";
export async function GET(request: Request) {
  const kind = new URL(request.url).searchParams.get("kind") ?? "word";
  if (kind !== "word" && kind !== "example") return jsonError("invalid", 400);
  const id = z.uuid().safeParse(new URL(request.url).searchParams.get("word"));
  if (!id.success) return jsonError("invalid", 400);
  try {
    const client = await createClient();
    const hasSession = (await cookies())
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    const auth = hasSession ? await client.auth.getUser() : null;
    const { data, error } = await client
      .from("words")
      .select("audio_word_url,audio_example_url,lektion")
      .eq("id", id.data)
      .eq("status", "published")
      .single();
    if (error || !data) return jsonError("unavailable", 404);
    const word = z
      .object({
        audio_word_url: z.string().nullable(),
        audio_example_url: z.string().nullable(),
        lektion: z.number().nullable(),
      })
      .parse(data);
    if (!auth?.data.user && word.lektion !== 1)
      return jsonError("unauthorized", 401);
    const path = kind === "word" ? word.audio_word_url : word.audio_example_url;
    if (!path) return jsonError("unavailable", 404);
    // Only private bucket object paths are accepted; never proxy arbitrary remote URLs.
    const audio = await client.storage
      .from("vocabulary-audio")
      .createSignedUrl(path, 120);
    if (audio.error) return jsonError("unavailable", 404);
    return Response.json(
      { url: audio.data.signedUrl },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
