import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { localPilotEnabled } from "@/lib/pilot/config";
import { currentUser } from "@/lib/learning/server";
import { jsonError } from "@/lib/auth/http";
import { comparisonManifestSchema, sampleSchema } from "@/lib/audio/manifest";
import { z } from "zod";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!localPilotEnabled()) return jsonError("unavailable", 404);
  try {
    const { client, user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    const allowed = await client.rpc("is_internal_pilot");
    if (allowed.error || allowed.data !== true)
      return jsonError("unauthorized", 403);
    const root = resolve("artifacts/audio/comparison");
    let manifest;
    try {
      manifest = comparisonManifestSchema.parse(
        JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8")),
      );
    } catch {
      manifest = null;
    }
    const samples =
      manifest?.samples ??
      z
        .array(sampleSchema)
        .parse(
          JSON.parse(await readFile(resolve(root, "samples.json"), "utf8")),
        );
    let selectedVoice: string | null = null;
    try {
      const selected = z
        .object({ voice: z.object({ id: z.string() }) })
        .parse(
          JSON.parse(
            await readFile(resolve(root, "../selected-voice.json"), "utf8"),
          ),
        );
      if (manifest?.voices.some((voice) => voice.id === selected.voice.id))
        selectedVoice = selected.voice.id;
    } catch {
      /* No owner voice choice yet. */
    }
    return Response.json(
      {
        ready: !!manifest,
        samples,
        voices: manifest?.voices ?? [],
        files: manifest?.files ?? [],
        production_voice_selected: !!selectedVoice,
        selected_voice: selectedVoice,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
