import { z } from "zod";
import { stateSchema, wordSchema } from "../learning/schema";
export const articleSchema = z.enum(["der", "die", "das"]);
export type Article = z.infer<typeof articleSchema>;
export const gameModes = [
  "article_sprint",
  "article_suffix",
  "article_baskets",
  "article_memory",
] as const;
export const gameModeSchema = z.enum(gameModes);
export type GameMode = z.infer<typeof gameModeSchema>;
export const ruleSchema = z.object({
  id: z.uuid(),
  kind: z.enum(["suffix", "semantic"]),
  pattern: z.string().min(1),
  article: articleSchema,
  explanation_uz: z.string(),
  examples: z.array(z.string()),
  exceptions: z.array(z.string()),
});
export type ArticleRule = z.infer<typeof ruleSchema>;
export const ruleLinkSchema = z.object({
  word_id: z.uuid(),
  rule_id: z.uuid(),
});
export type RuleLink = z.infer<typeof ruleLinkSchema>;
export const articleEventSchema = z.object({
  id: z.uuid(),
  word_id: z.uuid(),
  mode: gameModeSchema,
  answer: articleSchema,
  response_ms: z.number().int().min(0).max(120000),
  created_at: z.iso.datetime({ offset: true }),
});
export type ArticleEvent = z.infer<typeof articleEventSchema>;
export const gameSchema = z.object({
  id: z.uuid(),
  mode: gameModeSchema,
  word_ids: z.array(z.uuid()).min(1),
  current_index: z.number().int().nonnegative(),
  started_at: z.iso.datetime({ offset: true }),
  ends_at: z.iso.datetime({ offset: true }).nullable(),
  reveal_until: z.iso.datetime({ offset: true }).nullable(),
  finished_at: z.iso.datetime({ offset: true }).nullable(),
  correct_streak: z.number().int().nonnegative(),
  correct_count: z.number().int().nonnegative(),
  answer_count: z.number().int().nonnegative(),
  xp: z.number().int().nonnegative(),
  revision: z.number().int().nonnegative(),
});
export type ArticleGame = z.infer<typeof gameSchema>;
export const articleCatalogSchema = z.object({
  user_id: z.uuid().nullable().default(null),
  goal: z.union([z.literal(5), z.literal(10), z.literal(20)]).default(10),
  words: z.array(wordSchema),
  rules: z.array(ruleSchema),
  links: z.array(ruleLinkSchema),
  states: z.array(stateSchema),
  daily: z.object({
    new_words: z.number().int().nonnegative(),
    reviews: z.number().int().nonnegative(),
    correct: z.number().int().nonnegative(),
  }),
  day: z.string(),
});
export type ArticleCatalog = z.infer<typeof articleCatalogSchema>;
export const articleAnswerSchema = z.object({
  status: z.enum([
    "saved",
    "duplicate",
    "expired",
    "revealing",
    "conflict",
    "daily_limit",
    "unavailable",
    "invalid",
  ]),
  correct: z.boolean().optional(),
  xp_delta: z.number().optional(),
  bonus: z.number().optional(),
  state: stateSchema.nullable().optional(),
  game: gameSchema.nullable().optional(),
  rule: ruleSchema.nullable().optional(),
});
export type ArticleAnswer = z.infer<typeof articleAnswerSchema>;
