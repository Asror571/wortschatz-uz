import { createClient } from "@supabase/supabase-js";
import { readFile, writeFile, mkdir, access, unlink } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { z } from "zod";
import { createTtsProvider } from "../../lib/audio/provider";
import { speechText } from "../../lib/audio/tts";
const selectionSchema = z.object({
  provider: z.literal("google-cloud-tts"),
  voice: z.object({
    id: z.string().regex(/^de-DE-[A-Za-z0-9-]+$/),
    language: z.literal("de-DE"),
    gender: z.enum(["FEMALE", "MALE", "NEUTRAL", "UNKNOWN"]),
  }),
  source: z.literal("owner_comparison_choice"),
});
async function main() {
  const selection = selectionSchema.parse(
    JSON.parse(await readFile("artifacts/audio/selected-voice.json", "utf8")),
  );
  const key = process.env.GOOGLE_CLOUD_TTS_API_KEY,
    url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !url || !service)
    throw new Error(
      "Google TTS and server-side Supabase configuration are required.",
    );
  const provider = createTtsProvider({
    provider: selection.provider,
    apiKey: key,
  });
  const available = await provider.listVoices();
  if (!available.some((voice) => voice.id === selection.voice.id))
    throw new Error("Selected voice is no longer available; compare again.");
  const admin = createClient(url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const result = await admin
    .from("words")
    .select("id,lemma,article,separable,example_de")
    .eq("status", "published")
    .eq("source", "Blitz_A1.1_Wortschatz_DE-UZ.pdf")
    .order("id")
    .limit(1000);
  if (result.error) throw new Error(result.error.message);
  const words = z
    .array(
      z.object({
        id: z.uuid(),
        lemma: z.string(),
        article: z.string().nullable(),
        separable: z.boolean(),
        example_de: z.string().nullable(),
      }),
    )
    .parse(result.data);
  const root = resolve("artifacts/audio/generated");
  await mkdir(root, { recursive: true });
  const items: {
    word_id: string;
    kind: string;
    path: string;
    bytes: number;
    sha256: string;
  }[] = [];
  for (const word of words) {
    for (const kind of ["word", "example"] as const) {
      const text = kind === "word" ? speechText(word) : word.example_de;
      if (!text) continue;
      const hash = createHash("sha256")
        .update(
          JSON.stringify({
            provider: provider.id,
            voice: selection.voice.id,
            text,
            format: "mp3-mono-24k-32kbps-v1",
          }),
        )
        .digest("hex")
        .slice(0, 24);
      const target = resolve(root, `${hash}.mp3`);
      let cached = true;
      try {
        await access(target);
      } catch {
        cached = false;
      }
      if (!cached) {
        const bytes = await provider.synthesize({
          text,
          voice: selection.voice,
        });
        const raw = resolve(root, `${hash}.raw.mp3`);
        await writeFile(raw, bytes);
        const ff = spawnSync("ffmpeg", [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-i",
          raw,
          "-ac",
          "1",
          "-ar",
          "24000",
          "-codec:a",
          "libmp3lame",
          "-b:a",
          "32k",
          "-map_metadata",
          "-1",
          "-write_xing",
          "0",
          target,
        ]);
        if (ff.status !== 0)
          throw new Error(`MP3 conversion failed for ${word.id}`);
        await unlink(raw);
      }
      const bytes = await readFile(target);
      const path = `de-DE/${selection.voice.id}/${hash}.mp3`;
      const upload = await admin.storage
        .from("vocabulary-audio")
        .upload(path, bytes, {
          contentType: "audio/mpeg",
          upsert: true,
          cacheControl: "31536000",
        });
      if (upload.error) throw new Error(upload.error.message);
      const update = await admin
        .from("words")
        .update(
          kind === "word"
            ? { audio_word_url: path }
            : { audio_example_url: path },
        )
        .eq("id", word.id)
        .eq("status", "published");
      if (update.error) throw new Error(update.error.message);
      items.push({
        word_id: word.id,
        kind,
        path,
        bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
      await writeFile(
        resolve(root, "manifest.json"),
        JSON.stringify(
          { provider: provider.id, voice: selection.voice.id, items },
          null,
          2,
        ) + "\n",
      );
      console.log(`${word.id} ${kind}: uploaded`);
    }
  }
  const oversized = items.filter(
    (item) => item.kind === "word" && item.bytes > 30720,
  );
  await writeFile(
    resolve(root, "qc_report.md"),
    `# Generated audio QC\n\nPublished words: ${words.length}. Files: ${items.length}. Word files above approximately 30 KB: ${oversized.length}.\n\nVoice: ${selection.voice.id}. No missing example sentences were generated.\n`,
  );
  console.log(
    `Ready: ${items.length} files uploaded. Voice: ${selection.voice.id}.`,
  );
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Audio generation failed",
  );
  process.exitCode = 1;
});
