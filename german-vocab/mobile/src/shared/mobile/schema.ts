import { z } from "zod";
import { eventSchema, stateSchema } from "../learning/schema";
export const mobileEventSchema = eventSchema.extend({
  imported_guest:z.boolean().optional(),
  session_id: z.string().min(1).max(100),
  kind: z.enum(["study", "article"]),
});
export type MobileEvent = z.infer<typeof mobileEventSchema>;
export const mobileProfileSchema = z.object({
  purpose: z.enum(["work", "study", "exam", "travel", "hobby"]),
  level: z.enum(["zero", "A1", "A2", "B1+"]),
  minutes_goal: z.union([
    z.literal(5),
    z.literal(10),
    z.literal(15),
    z.literal(20),
  ]),
  completed_at: z.iso.datetime({ offset: true }),
});
export type MobileProfile = z.infer<typeof mobileProfileSchema>;
export const dayStatsSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  xp: z.number().int().nonnegative(),
  reviews: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  new_words: z.number().int().nonnegative(),
  minutes: z.coerce.number().nonnegative(),
  article_reviews: z.number().int().nonnegative(),
  article_correct: z.number().int().nonnegative(),
  article_new_words: z.number().int().nonnegative(),
});
export const cloudSchema = z.object({
  user_id: z.uuid(),
  states: z.array(stateSchema).max(10000),
  article_states: z.array(stateSchema).max(10000),
  daily: z.array(dayStatsSchema).max(5000),
  badges: z.array(z.string()).max(100),
  profile: mobileProfileSchema.nullable(),
  daily_goal: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  saved_ids: z.array(z.uuid()).max(2000),
  fetched_at: z.iso.datetime({ offset: true }),
});
export type CloudSnapshot = z.infer<typeof cloudSchema>;
export const syncInputSchema = z
  .object({
    events: z.array(mobileEventSchema).max(50),
    profile: mobileProfileSchema.optional(),
    daily_goal: z
      .union([z.literal(5), z.literal(10), z.literal(20)])
      .optional(),
    stars: z
      .array(z.object({ word_id: z.uuid(), saved: z.boolean() }))
      .max(50)
      .optional(),
  })
  .strict();
export const syncResponseSchema = z.object({
  accepted: z.array(z.uuid()),
  held: z.array(z.uuid()),
  accepted_stars: z.array(z.uuid()),
  deferred: z.boolean(),
  cloud: cloudSchema,
});
export function selectPending(
  events: readonly MobileEvent[],
  accepted: readonly string[],
  limit = 50,
) {
  const done = new Set(accepted),
    seen = new Set<string>();
  return [...events]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .filter((e) => {
      if (done.has(e.id) || seen.has(e.id)) return false;
      seen.add(e.id);
      return true;
    })
    .slice(0, Math.max(0, Math.min(50, limit)));
}
