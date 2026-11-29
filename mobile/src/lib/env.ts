import { z } from "zod";
const url = z.url().refine((value) => {
  const u = new URL(value);
  return (
    !u.username &&
    !u.password &&
    !u.search &&
    !u.hash &&
    (u.pathname === "/" || !u.pathname) &&
    (u.protocol === "https:" ||
      (u.protocol === "http:" &&
        ["127.0.0.1", "localhost", "10.0.2.2", "[::1]"].includes(u.hostname)))
  );
}, "HTTPS or emulator loopback is required").transform(value => new URL(value).origin);
export function parseMobileEnv(value: {
  api?: string;
  supabase?: string;
  key?: string;
}) {
  if (!value.api && !value.supabase && !value.key) return null;
  return z
    .object({ api: url, supabase: url, key: z.string().min(20) })
    .parse(value);
}
export const mobileEnv = parseMobileEnv({
  api: process.env.EXPO_PUBLIC_APP_API_URL,
  supabase: process.env.EXPO_PUBLIC_SUPABASE_URL,
  key: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
});

export const emailAuthEnabled = process.env.EXPO_PUBLIC_AUTH_EMAIL_ENABLED === "true";
