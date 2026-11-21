import { z } from "zod";
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20),
});
export function parsePublicEnv(input: Record<string, string | undefined>) {
  return publicSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: input.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: input.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}
export function parseServerEnv(input: Record<string, string | undefined>) {
  return z
    .object({
      SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional(),
      TELEGRAM_BOT_TOKEN: z.string().min(20).optional(),
      TELEGRAM_BOT_USERNAME: z
        .string()
        .regex(/^[A-Za-z0-9_]{5,32}$/)
        .optional(),
      APP_URL: z.url().optional(),
      AUTH_GOOGLE_ENABLED: z.enum(["true", "false"]).optional(),
      AUTH_TELEGRAM_ENABLED: z.enum(["true", "false"]).optional(),
      LOCAL_PILOT_ENABLED: z.enum(["true", "false"]).optional(),
      GOOGLE_CLOUD_TTS_API_KEY: z.string().min(20).optional(),
    })
    .superRefine((value, ctx) => {
      const telegram =
        !!value.TELEGRAM_BOT_TOKEN || !!value.TELEGRAM_BOT_USERNAME;
      if (
        (value.AUTH_GOOGLE_ENABLED === "true" || value.AUTH_TELEGRAM_ENABLED === "true" || telegram) &&
        (!value.SUPABASE_SERVICE_ROLE_KEY || !value.APP_URL)
      )
        ctx.addIssue({
          code: "custom",
          message:
            "Enabled auth requires APP_URL and a server service-role key",
        });
      if (
        telegram &&
        (!value.TELEGRAM_BOT_TOKEN || !value.TELEGRAM_BOT_USERNAME)
      )
        ctx.addIssue({
          code: "custom",
          message: "Telegram requires both bot token and bot username",
        });
    })
    .parse({
      SUPABASE_SERVICE_ROLE_KEY: input.SUPABASE_SERVICE_ROLE_KEY || undefined,
      TELEGRAM_BOT_TOKEN: input.TELEGRAM_BOT_TOKEN || undefined,
      TELEGRAM_BOT_USERNAME: input.TELEGRAM_BOT_USERNAME || undefined,
      APP_URL: input.APP_URL || undefined,
      AUTH_GOOGLE_ENABLED: input.AUTH_GOOGLE_ENABLED || undefined,
      AUTH_TELEGRAM_ENABLED: input.AUTH_TELEGRAM_ENABLED || undefined,
      LOCAL_PILOT_ENABLED: input.LOCAL_PILOT_ENABLED || undefined,
      GOOGLE_CLOUD_TTS_API_KEY: input.GOOGLE_CLOUD_TTS_API_KEY || undefined,
    });
}
