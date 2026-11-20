import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { z } from "zod";
import { createTtsProvider } from "../../lib/audio/provider";
import { comparisonVoices } from "../../lib/audio/tts";
import {
  sampleSchema,
  comparisonManifestSchema,
} from "../../lib/audio/manifest";
async function main() {
  const key = process.env.GOOGLE_CLOUD_TTS_API_KEY;
  if (!key)
    throw new Error(
      "Add GOOGLE_CLOUD_TTS_API_KEY to .env.local first. The key must not be sent in chat.",
    );
  const root = resolve("artifacts/audio/comparison");
  const samples = z
    .array(sampleSchema)
    .length(25)
    .parse(JSON.parse(await readFile(resolve(root, "samples.json"), "utf8")));
  const provider = createTtsProvider({
    provider: "google-cloud-tts",
    apiKey: key,
  });
  const available = await provider.listVoices();
  const voices = comparisonVoices(available);
  if (voices.length < 2)
    throw new Error(
      "At least two available German voices are needed for comparison.",
    );
  const files: ReturnType<typeof comparisonManifestSchema.parse>["files"] = [];
  for (const voice of voices) {
    await mkdir(resolve(root, voice.id), { recursive: true });
    for (const sample of samples) {
      const id = createHash("sha256")
        .update(
          JSON.stringify({
            provider: provider.id,
            voice: voice.id,
            text: sample.speech_text,
            format: "mp3-mono-24k-32kbps-v1",
          }),
        )
        .digest("hex")
        .slice(0, 24);
      const file = `${voice.id}/${id}.mp3`;
      const target = resolve(root, file);
      let cached = true;
      try {
        await access(target);
      } catch {
        cached = false;
      }
      if (!cached) {
        const bytes = await provider.synthesize({
          text: sample.speech_text,
          voice,
        });
        const input = resolve(root, `${id}.raw.mp3`);
        await writeFile(input, bytes);
        const ff = spawnSync(
          "ffmpeg",
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            input,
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
          ],
          { encoding: "utf8" },
        );
        if (ff.status !== 0)
          throw new Error(`ffmpeg failed for ${sample.source_id}`);
        const { unlink } = await import("node:fs/promises");
        await unlink(input);
      }
      const audio = await readFile(target);
      files.push({
        source_id: sample.source_id,
        voice_id: voice.id,
        file,
        bytes: audio.length,
        sha256: createHash("sha256").update(audio).digest("hex"),
      });
      console.log(
        `${voice.id}: ${sample.source_id} ${cached ? "cached" : "generated"}`,
      );
    }
  }
  const manifest = comparisonManifestSchema.parse({
    source_sha256: samples[0].source_sha256,
    created_at: new Date().toISOString(),
    provider: provider.id,
    production_voice_selected: false,
    samples,
    voices,
    files,
  });
  await writeFile(
    resolve(root, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  const oversized = files.filter((f) => f.bytes > 30720);
  const duplicates = samples.flatMap((sample) => {
    const rows = files.filter((f) => f.source_id === sample.source_id);
    return rows.flatMap((row, i) =>
      rows
        .slice(i + 1)
        .filter((other) => other.sha256 === row.sha256)
        .map(
          (other) => `${sample.source_id}: ${row.voice_id} = ${other.voice_id}`,
        ),
    );
  });
  await writeFile(
    resolve(root, "qc_report.md"),
    `# Audio comparison QC\n\nSamples: ${samples.length}; voices: ${voices.length}; files: ${files.length}.\n\nFiles above 30 KB: ${oversized.length}.\nIdentical voice outputs: ${duplicates.length}.\n\n${duplicates.join("\n")}\n\nNo production voice selected. Listening review is required.\n`,
  );
  console.log(
    `Comparison ready: ${files.length} files. Listen at /audio-compare before selecting a production voice.`,
  );
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Audio comparison failed",
  );
  process.exitCode = 1;
});
