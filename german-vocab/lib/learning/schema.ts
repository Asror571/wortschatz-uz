import { experienceSchema } from "../preferences/schema";
import { learningProfileSchema } from "../onboarding/schema";
import { z } from "zod";
export const wordSchema = z.object({
  id: z.uuid(),
  lemma: z.string(),
  source: z.string().nullable().default(null),
  level: z.string().default("A1.1"),
  plural_notation: z.boolean().default(false),
  article: z.enum(["der", "die", "das"]).nullable(),
  pos: z.enum(["noun", "verb", "adj", "adv", "phrase", "other"]),
  plural: z.string().nullable(),
  translation_uz: z.string(),
  example_de: z.string().nullable(),
  example_uz: z.string().nullable(),
  image_url: z
    .string()
    .regex(/^\/vocabulary\/[a-zA-Z0-9/_-]+\.(png|webp|jpg)$/)
    .nullable()
    .optional(),
  visual_note_uz: z.string().nullable().optional(),
  audio_word_url: z.string().nullable(),
  audio_example_url: z.string().nullable(),
  lektion: z.number().int().min(1).max(12).nullable(),
  source_url: z.url().nullable().default(null),
  source_revision: z.string().nullable().default(null),
  source_license: z.string().nullable().default(null),
  separable: z.boolean(),
  sg_only: z.boolean(),
  pl_only: z.boolean(),
  verb_forms: z.string().nullable(),
});
export type Word = z.infer<typeof wordSchema>;
export const stateSchema = z.object({
  sm2: z
    .object({
      ease: z.number().min(1.3).max(1000),
      interval: z.number().int().min(0).max(3650),
      repetitions: z.number().int().nonnegative(),
    })
    .nullable()
    .optional(),
  word_id: z.uuid(),
  box: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  due_at: z.iso.datetime({ offset: true }),
  correct_streak: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  first_seen_at: z.iso.datetime({ offset: true }),
  last_reviewed_at: z.iso.datetime({ offset: true }).nullable(),
  mastered: z.boolean(),
  revision: z.number().int().nonnegative(),
});
export type WordState = z.infer<typeof stateSchema>;
export const modes = [
  "flashcard",
  "multiple_choice_de_uz",
  "multiple_choice_uz_de",
  "typing",
  "listening",
  "matching",
  "scramble",
  "cloze",
] as const;
export type ExerciseMode = (typeof modes)[number];
export const eventSchema = z.object({
  scheduler_version: z.literal("sm2-v1").optional(),
  assisted: z.boolean().optional(),
  id: z.uuid(),
  word_id: z.uuid(),
  mode: z.enum(modes),
  answer: z.string().max(2000),
  response_ms: z.number().int().min(0).max(120000),
  created_at: z.iso.datetime({ offset: true }),
  typing_mode: z.enum(["lenient", "strict"]).default("lenient"),
});
export type ReviewEvent = z.infer<typeof eventSchema>;
export const categorySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title_uz: z.string(),
  type: z.enum(["lesson", "topic"]),
  sort_order: z.number(),
  icon: z.string().nullable(),
});
export const settingsSchema = experienceSchema.extend({
  daily_goal: z.union([z.literal(5), z.literal(10), z.literal(20)]).default(10),
  typing_mode: z.enum(["lenient", "strict"]).default("lenient"),
  autoplay: z.boolean().default(true),
  dark_mode: z.boolean().default(false),
});
export type Settings = z.infer<typeof settingsSchema>;
export const catalogSchema = z.object({
  saved_ids: z.array(z.uuid()).default([]),
  learning_profile: learningProfileSchema.nullable().default(null),
  internal_pilot: z.boolean().default(false),
  internal_pilot_available: z.boolean().default(false),
  words: z.array(wordSchema),
  categories: z.array(categorySchema),
  links: z.array(
    z.object({
      word_id: z.uuid(),
      category_id: z.uuid(),
      sort_order: z.number().int().nonnegative().default(0),
    }),
  ),
  states: z.array(stateSchema),
  user: z
    .object({ id: z.uuid(), display_name: z.string().nullable() })
    .nullable(),
  settings: settingsSchema,
  day: z.string(),
  active_days: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).default([]),
  daily: z.object({
    new_words: z.number(),
    reviews: z.number(),
    correct: z.number(),
  }),
});
export type Catalog = z.infer<typeof catalogSchema>;
