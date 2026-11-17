import { readFile, writeFile } from "node:fs/promises";
import { comparisonManifestSchema } from "../../lib/audio/manifest";
const voice = process.argv[process.argv.indexOf("--voice") + 1];
const manifest = comparisonManifestSchema.parse(
  JSON.parse(
    await readFile("artifacts/audio/comparison/manifest.json", "utf8"),
  ),
);
const selected = manifest.voices.find((v) => v.id === voice);
if (
  !process.argv.includes("--voice") ||
  !selected ||
  manifest.files.filter((f) => f.voice_id === voice).length !== 25
)
  throw new Error(
    "Choose a fully generated comparison voice with --voice VOICE_ID after listening.",
  );
await writeFile(
  "artifacts/audio/selected-voice.json",
  JSON.stringify(
    {
      provider: manifest.provider,
      voice: selected,
      approved_at: new Date().toISOString(),
      source: "owner_comparison_choice",
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Selected ${selected.id}. Run audio:generate to build and upload published content audio.`,
);
