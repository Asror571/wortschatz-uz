import { z } from "zod";
export const purposes = ["work", "exam", "travel", "family", "hobby"] as const;
export const levels = ["A1", "A2", "B1+"] as const;
export const onboardingInputSchema = z.object({
  purpose: z.enum(purposes),
  level: z.enum(levels),
  daily_goal: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  topic_ids: z
    .array(z.uuid())
    .max(3)
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate topics"),
});
export type OnboardingInput = z.infer<typeof onboardingInputSchema>;
export const learningProfileSchema = onboardingInputSchema.extend({
  completed_at: z.iso.datetime({ offset: true }),
});
export const defaults: OnboardingInput = {
  purpose: "work",
  level: "A1",
  daily_goal: 10,
  topic_ids: [],
};
