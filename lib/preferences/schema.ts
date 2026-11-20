import { z } from "zod";
export const experienceSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("light"),
  effects: z.boolean().default(true),
  session_length: z
    .union([z.literal(5), z.literal(10), z.literal(20)])
    .default(10),
  audio_speed: z.union([z.literal(0.75), z.literal(1)]).default(1),
});
export const preferenceInputSchema = experienceSchema
  .extend({
    daily_goal: z.union([z.literal(5), z.literal(10), z.literal(20)]),
    typing_mode: z.enum(["lenient", "strict"]),
    autoplay: z.boolean(),
    dark_mode: z.boolean().default(false),
  })
  .strict();
export type Preferences = z.infer<typeof preferenceInputSchema>;
