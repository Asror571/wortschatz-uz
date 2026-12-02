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

const webAppUserSchema = z.object({
  id: z.number().int().positive(),
  first_name: z.string().min(1).max(200),
  last_name: z.string().max(200).optional(),
  username: z.string().max(100).optional(),
  photo_url: z.string().url().optional(),
});

export function verifyTelegramWebAppInitData(
  initData: string,
  token: string,
  now: Date = new Date(),
) {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash") ?? "";
  if (!/^[a-f0-9]{64}$/.test(hash))
    throw new Error("Invalid Telegram Mini App hash");
  const authDateRaw = params.get("auth_date") ?? "";
  if (!/^\d+$/.test(authDateRaw))
    throw new Error("Invalid Telegram Mini App auth_date");
  const seconds = Math.floor(now.getTime() / 1000);
  const at = Number(authDateRaw);
  if (at > seconds + 60 || seconds - at > 86400)
    throw new Error("Expired Telegram Mini App session");

  const entries: [string, string][] = [];
  params.forEach((value, key) => {
    if (key !== "hash") entries.push([key, value]);
  });
  entries.sort(([a], [b]) => a.localeCompare(b));
  const check = entries.map(([k, v]) => `${k}=${v}`).join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(token).digest();
  const expected = createHmac("sha256", secretKey).update(check).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex")))
    throw new Error("Invalid Telegram Mini App signature");

  const rawUser = params.get("user");
  if (!rawUser) throw new Error("Missing Telegram user");
  const user = webAppUserSchema.parse(JSON.parse(rawUser));
  return {
    id: String(user.id),
    first_name: user.first_name,
    last_name: user.last_name,
    username: user.username,
    photo_url: user.photo_url,
    auth_date: authDateRaw,
  };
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
