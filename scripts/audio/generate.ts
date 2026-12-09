import { createClient } from "@supabase/supabase-js";
import {
  readFile,
  writeFile,
  appendFile,
  mkdir,
  access,
  unlink,
  rename,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { z } from "zod";
import { createTtsProvider } from "../../lib/audio/provider";
import {
  elevenLabsConfig,
  synthesizeElevenLabs,
} from "../../lib/audio/providers/elevenlabs";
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
function elevenGenerator() {
  const config = elevenLabsConfig();
  if (!/^[a-zA-Z0-9_-]+$/.test(config.voiceId))
    throw new Error("Invalid ElevenLabs voice ID");
  return {
    id: "elevenlabs",
    voice: config.voiceId,
    model: config.model,
    synthesize: async (text: string) =>
      Buffer.from(await synthesizeElevenLabs(config, text, 0.95)),
  };
}

async function googleGenerator() {
  const selection = selectionSchema.parse(
    JSON.parse(await readFile("artifacts/audio/selected-voice.json", "utf8")),
  );
  const apiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY;
  if (!apiKey) throw new Error("Google TTS API key is required.");
  const provider = createTtsProvider({ provider: selection.provider, apiKey });
  const available = await provider.listVoices();
  if (!available.some((voice) => voice.id === selection.voice.id))
    throw new Error("Selected voice is no longer available; compare again.");
  return {
    id: provider.id,
    voice: selection.voice.id,
    model: undefined,
    synthesize: (text: string) =>
      provider.synthesize({ text, voice: selection.voice }),
  };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const useElevenLabs = process.argv.includes("--elevenlabs");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !service)
    throw new Error("Server-side Supabase configuration is required.");

  const admin = createClient(url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const wordSchema = z.object({
    id: z.uuid(),
    lemma: z.string(),
    article: z.string().nullable(),
    separable: z.boolean(),
    example_de: z.string().nullable(),
    audio_word_url: z.string().nullable(),
    audio_example_url: z.string().nullable(),
  });
  const words: z.infer<typeof wordSchema>[] = [];
  let cursor: string | undefined;
  for (;;) {
    let query = admin
      .from("words")
      .select(
        "id,lemma,article,separable,example_de,audio_word_url,audio_example_url",
      )
      .eq("status", "published")
      .order("id")
      .limit(500);
    if (!useElevenLabs)
      query = query.eq("source", "Blitz_A1.1_Wortschatz_DE-UZ.pdf");
    if (cursor) query = query.gt("id", cursor);
    const result = await query;
    if (result.error) throw new Error(result.error.message);
    const page = wordSchema.array().parse(result.data);
    if (!page.length) break;
    words.push(...page);
    cursor = page.at(-1)?.id;
  }
  if (dryRun) {
    const texts = words.flatMap((word) =>
      [speechText(word), word.example_de?.trim()].filter(
        (text): text is string => Boolean(text),
      ),
    );
    const unique = [...new Set(texts)];
    console.log(
      JSON.stringify({
        publishedWords: words.length,
        audioItems: texts.length,
        uniqueTexts: unique.length,
        maximumBillableCharactersBeforeCache: unique.reduce(
          (sum, text) => sum + [...text].length,
          0,
        ),
      }),
    );
    return;
  }

  const generator = useElevenLabs ? elevenGenerator() : await googleGenerator();
  const root = resolve("artifacts/audio/generated");
  await mkdir(root, { recursive: true });
  const items: {
    word_id: string;
    kind: string;
    path: string;
    bytes: number;
    sha256: string;
    previousPath: string | null;
  }[] = [];
  for (const word of words) {
    for (const kind of ["word", "example"] as const) {
      const text = (
        kind === "word" ? speechText(word) : word.example_de
      )?.trim();
      if (!text) continue;
      const hash = createHash("sha256")
        .update(
          JSON.stringify({
            provider: generator.id,
            voice: generator.voice,
            model: generator.model,
            text,
            format: "mp3-mono-24k-32kbps-v1",
          }),
        )
        .digest("hex")
        .slice(0, 24);
      const path = `de-DE/${generator.voice}/${hash}.mp3`;
      const field = kind === "word" ? "audio_word_url" : "audio_example_url";
      const previousPath = word[field];
      if (previousPath === path) continue;
      const target = resolve(root, `${hash}.mp3`);
      let cached = true;
      try {
        await access(target);
      } catch {
        cached = false;
      }
      if (!cached) {
        const bytes = await generator.synthesize(text);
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
          `${target}.partial.mp3`,
        ]);
        if (ff.status !== 0)
          throw new Error(`MP3 conversion failed for ${word.id}`);
        await rename(`${target}.partial.mp3`, target);
        await unlink(raw);
      }
      const bytes = await readFile(target);
      const upload = await admin.storage
        .from("vocabulary-audio")
        .upload(path, bytes, {
          contentType: "audio/mpeg",
          upsert: true,
          cacheControl: "31536000",
        });
      if (upload.error) throw new Error(upload.error.message);
      await appendFile(
        resolve(root, "replacements.jsonl"),
        JSON.stringify({ wordId: word.id, field, previousPath, path }) + "\n",
      );
      const updateQuery = admin
        .from("words")
        .update({ [field]: path })
        .eq("id", word.id)
        .eq("status", "published");
      const update = await (
        previousPath === null
          ? updateQuery.is(field, null)
          : updateQuery.eq(field, previousPath)
      )
        .select("id")
        .single();
      if (update.error) throw new Error(update.error.message);
      items.push({
        word_id: word.id,
        kind,
        path,
        previousPath,
        bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
      await writeFile(
        resolve(root, "manifest.json"),
        JSON.stringify(
          { provider: generator.id, voice: generator.voice, items },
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
    `# Generated audio QC\n\nPublished words: ${words.length}. Files: ${items.length}. Word files above approximately 30 KB: ${oversized.length}.\n\nVoice: ${generator.voice}. No missing example sentences were generated.\n`,
  );
  console.log(
    `Ready: ${items.length} files uploaded. Voice: ${generator.voice}.`,
  );
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Audio generation failed",
  );
  process.exitCode = 1;
});
