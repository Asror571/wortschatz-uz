import { z } from "zod";
export const sampleSchema = z.object({
  source_id: z.string().regex(/^p\d{2}-r\d{3}$/),
  lemma: z.string(),
  article: z.string().nullable(),
  separable: z.boolean(),
  raw_de: z.string(),
  speech_text: z.string(),
  source_sha256: z.string().length(64),
});
export const comparisonManifestSchema = z.object({
  source_sha256: z.string(),
  created_at: z.string(),
  provider: z.string(),
  production_voice_selected: z.literal(false),
  samples: z.array(sampleSchema).length(25),
  voices: z.array(
    z.object({
      id: z.string(),
      language: z.literal("de-DE"),
      gender: z.string(),
    }),
  ),
  files: z.array(
    z.object({
      source_id: z.string(),
      voice_id: z.string(),
      file: z.string().regex(/^[A-Za-z0-9_-]+\/[a-f0-9]+\.mp3$/),
      bytes: z.number(),
      sha256: z.string(),
    }),
  ),
});
export type ComparisonManifest = z.infer<typeof comparisonManifestSchema>;
