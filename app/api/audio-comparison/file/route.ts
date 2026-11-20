import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { localPilotEnabled } from "@/lib/pilot/config";
import { currentUser } from "@/lib/learning/server";
import { jsonError } from "@/lib/auth/http";
import { comparisonManifestSchema } from "@/lib/audio/manifest";
export async function GET(request: Request) {
  if (!localPilotEnabled()) return jsonError("unavailable", 404);
  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    const allowed = await client.rpc("is_internal_pilot");
    if (allowed.error || allowed.data !== true)
      return jsonError("unauthorized", 403);
    const query = new URL(request.url).searchParams;
    const root = resolve("artifacts/audio/comparison");
    const manifest = comparisonManifestSchema.parse(
      JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8")),
    );
    const file = manifest.files.find(
      (item) =>
        item.voice_id === query.get("voice") &&
        item.source_id === query.get("source"),
    );
    if (!file) return jsonError("unavailable", 404);
    const bytes = await readFile(resolve(root, file.file));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return jsonError("unavailable", 404);
  }
}
