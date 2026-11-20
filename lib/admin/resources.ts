import { z } from "zod";
export const categoryData = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    title_uz: z.string().min(1).max(200),
    type: z.enum(["lesson", "topic"]),
    sort_order: z.number().int().min(0).max(10000),
    icon: z.string().max(60).nullable(),
    word_ids: z
      .array(z.uuid())
      .max(1000)
      .refine((v) => new Set(v).size === v.length),
  })
  .strict();
export const ruleData = z
  .object({
    kind: z.enum(["suffix", "semantic"]),
    pattern: z.string().min(1).max(100),
    article: z.enum(["der", "die", "das"]),
    explanation_uz: z.string().min(1).max(4000),
    word_ids: z.array(z.uuid()).max(1000),
    example_ids: z.array(z.uuid()).max(50),
    exception_ids: z.array(z.uuid()).max(50),
    internal_pilot_only: z.boolean(),
  })
  .strict();
export const resourceAction = z
  .object({
    kind: z.enum(["category", "rule"]),
    action: z.enum(["save", "approve", "publish", "return", "delete"]),
    id: z.uuid().nullable(),
    revision: z.number().int().nonnegative(),
    reason: z.string().min(3).max(1000),
    data: z.union([categoryData, ruleData]).optional(),
  })
  .strict()
  .superRefine((v, c) => {
    if (
      v.action === "save" &&
      !(v.kind === "category" ? categoryData : ruleData).safeParse(v.data)
        .success
    )
      c.addIssue({ code: "custom", message: "Invalid resource data" });
    if (v.action !== "save" && !v.id)
      c.addIssue({ code: "custom", message: "ID required" });
  });
export const categoryRow = categoryData
  .omit({ word_ids: true })
  .extend({ id: z.uuid(), manage_version: z.number().int() });
export const ruleRow = ruleData
  .omit({ word_ids: true, example_ids: true, exception_ids: true })
  .extend({
    id: z.uuid(),
    examples: z.array(z.string()),
    exceptions: z.array(z.string()),
    status: z.enum(["draft", "needs_review", "approved", "published"]),
    manage_version: z.number().int(),
    publication_basis: z.string().nullable(),
    reviewed_by: z.uuid().nullable(),
    reviewed_at: z.string().nullable(),
  });
export const resourceWorkspace = z.object({
  readonly: z.boolean(),
  role: z.enum(["editor", "reviewer", "admin"]).nullable(),
  categories: z.array(categoryRow),
  rules: z.array(ruleRow),
  links: z.array(
    z.object({
      word_id: z.uuid(),
      category_id: z.uuid(),
      sort_order: z.number(),
    }),
  ),
  rule_links: z.array(z.object({ word_id: z.uuid(), rule_id: z.uuid() })),
  words: z.array(
    z.object({
      id: z.uuid(),
      lemma: z.string(),
      article: z.enum(["der", "die", "das"]).nullable(),
      pos: z.string(),
      status: z.string(),
    }),
  ),
});
export const intakeMeta = z.object({
  id: z.uuid(),
  filename: z.string(),
  sha256: z.string(),
  row_count: z.number(),
  created_at: z.string(),
  status: z.literal("needs_review"),
  license_status: z.literal("internal_only"),
});
export const previewSchema = z.object({
  sha256: z.string(),
  total: z.number(),
  flagged: z.number(),
  issues: z.record(z.string(), z.number()),
  rows: z.array(
    z.object({
      line: z.number(),
      values: z.record(z.string(), z.string()),
      issues: z.array(z.string()),
    }),
  ),
});
export const intakeInput = z
  .object({
    action: z.enum(["preview", "stage"]),
    filename: z.string().min(1).max(160),
    csv: z.string().min(1).max(1048576),
    expected_sha256: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
    confirmed: z.literal(true).optional(),
    reason: z.string().min(3).max(1000).optional(),
  })
  .strict();
export const bulkInput = z
  .object({
    lektion: z.number().int().min(1).max(12),
    items: z
      .array(
        z
          .object({ id: z.uuid(), revision: z.number().int().nonnegative() })
          .strict(),
      )
      .min(1)
      .max(50),
    reason: z.string().min(3).max(1000),
    confirmed: z.literal(true),
  })
  .strict();
export const statsSchema = z.object({
  registered: z.number(),
  pilot: z.number(),
  active_7d: z.number(),
  open_reports: z.number(),
  most_reported: z.array(
    z.object({ word_id: z.uuid(), lemma: z.string(), count: z.number() }),
  ),
});
