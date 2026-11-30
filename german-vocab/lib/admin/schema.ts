import { z } from "zod";
import { wordSchema } from "../learning/schema";
const text = z.string().max(4000).nullable();
const path = z
  .string()
  .max(500)
  .regex(/^\/vocabulary\/[a-zA-Z0-9/_-]+\.(png|webp|jpg)$/)
  .nullable();
export const editSchema = z
  .object({
    lemma: z.string().min(1).max(300),
    article: z.enum(["der", "die", "das"]).nullable(),
    pos: z.enum(["noun", "verb", "adj", "adv", "phrase", "other"]),
    plural_notation: z.boolean(),
    plural: text,
    sg_only: z.boolean(),
    pl_only: z.boolean(),
    verb_forms: text,
    separable: z.boolean(),
    translation_uz: z.string().max(4000),
    translation_ru: text,
    note_uz: text,
    example_de: text,
    example_uz: text,
    pron_tip_uz: text,
    ipa: text,
    level: z.string().min(1).max(30),
    lektion: z.number().int().min(1).max(12).nullable(),
    audio_word_url: z.string().max(500).nullable(),
    audio_example_url: z.string().max(500).nullable(),
    image_url: path,
    visual_note_uz: text,
    qc_flags: z.array(z.string().max(100)).max(50),
    duplicate_of: z.uuid().nullable(),
    license_status: z.enum(["internal_only", "cleared", "own"]),
    source_license: text,
  })
  .partial()
  .strict();
export const proposalSchema = z
  .object({
    translation_uz_proposal: text,
    example_de_proposal: text,
    example_uz_proposal: text,
    pron_tip_uz_proposal: text,
  })
  .strict();
export const actionSchema = z
  .discriminatedUnion("action", [
    z.object({
      action: z.literal("edit"),
      id: z.uuid(),
      revision: z.number().int().nonnegative(),
      data: editSchema,
    }),
    z.object({
      action: z.literal("report"),
      id: z.uuid(),
      revision: z.number().int().nonnegative(),
      data: z
        .object({ report_id: z.uuid(), status: z.enum(["fixed", "rejected"]) })
        .strict(),
    }),
    z.object({
      action: z.literal("proposal"),
      id: z.uuid(),
      revision: z.number().int().nonnegative(),
      data: proposalSchema.refine((value) =>
        Object.values(value).some((v) => !!v?.trim()),
      ),
    }),
    z.object({
      action: z.enum(["apply", "reject", "approve", "publish", "return"]),
      id: z.uuid(),
      revision: z.number().int().nonnegative(),
    }),
  ])
  .and(z.object({ reason: z.string().min(3).max(1000) }));
export const adminWordSchema = wordSchema.extend({
  translation_ru: text,
  note_uz: text,
  pron_tip_uz: text,
  ipa: text,
  source: z.string(),
  license_status: z.enum(["internal_only", "cleared", "own"]),
  status: z.enum(["draft", "needs_review", "approved", "published"]),
  source_page: z.number().nullable(),
  source_row: z.number().nullable(),
  raw_de: text,
  raw_uz: text,
  qc_flags: z.array(z.string()),
  duplicate_of: z.uuid().nullable(),
  reviewed_by: z.uuid().nullable(),
  reviewed_at: z.string().nullable(),
  publication_basis: text,
  image_url: text,
  visual_note_uz: text,
  review_version: z.number().int(),
});
export type AdminWord = z.infer<typeof adminWordSchema>;
export const proposalRowSchema = proposalSchema.extend({
  word_id: z.uuid(),
  topic_slugs_proposal: z.array(z.string()).nullable(),
  status: z.literal("needs_review"),
  created_by: z.uuid().nullable(),
  created_at: z.string(),
});
export const workspaceSchema = z.object({
  role: z.enum(["editor", "reviewer", "admin"]).nullable(),
  readonly: z.boolean(),
  words: z.array(adminWordSchema),
  proposals: z.array(proposalRowSchema),
  reports: z.array(
    z.object({
      id: z.uuid(),
      word_id: z.uuid(),
      reason: z.enum(["translation", "article", "pronunciation", "other"]),
      comment: text,
      status: z.enum(["open", "fixed", "rejected"]),
      created_at: z.string(),
    }),
  ),
  audit: z.array(
    z.object({
      id: z.number(),
      actor_id: z.uuid().nullable(),
      table_name: z.string(),
      row_id: z.string().nullable(),
      operation: z.string(),
      reason: text,
      old_data: z.unknown(),
      new_data: z.unknown(),
      created_at: z.string(),
    }),
  ),
});
