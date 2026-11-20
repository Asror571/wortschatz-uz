import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
const schema = z
  .object({
    id: z.string().regex(/^[1-9]\d{0,15}$/),
    first_name: z.string().min(1).max(200),
    last_name: z.string().max(200).optional(),
    username: z.string().max(100).optional(),
    photo_url: z.url().optional(),
    auth_date: z.string().regex(/^\d+$/),
    hash: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export function verifyTelegram(input: unknown, token: string, now: Date) {
  const data = schema.parse(input);
  const seconds = Math.floor(now.getTime() / 1000),
    at = Number(data.auth_date);
  if (at > seconds + 30 || seconds - at > 300)
    throw new Error("Expired Telegram authentication");
  const check = Object.entries(data)
    .filter(([key]) => key !== "hash")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const key = createHash("sha256").update(token).digest();
  const expected = createHmac("sha256", key).update(check).digest();
  if (!timingSafeEqual(expected, Buffer.from(data.hash, "hex")))
    throw new Error("Invalid Telegram authentication");
  return data;
}
export function safeNext(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\r\n]/u.test(value)
  )
    return "/";
  return value;
}
