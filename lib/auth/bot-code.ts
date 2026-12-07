import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const botCodeSchema = z.string().regex(/^\d{6}$/);
export const opaqueSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const transactionSeconds = 600;
// Finish before the upstream Supabase OAuth state expires; enrollment has no upstream state.
export const oauthWindowSeconds = 240;
export const codeSeconds = 120;
export function opaque() { return randomBytes(32).toString("base64url"); }
export function digest(value: string) { return createHash("sha256").update(value).digest("hex"); }
export function constantEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
// A Telegram retry delivers the same code without storing its plaintext.
export function deliveryCode(pepper: string, transaction: string, user: string, update: number) {
  return (createHmac("sha256", pepper).update(`${transaction}:${user}:${update}`).digest().readUInt32BE(0) % 1_000_000).toString().padStart(6, "0");
}
export function codeDigest(pepper: string, transaction: string, code: string) {
  return createHmac("sha256", pepper).update(`${transaction}:${code}`).digest("hex");
}
export function pkce(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}
export function authorizationInput(params: URLSearchParams, clientId: string, callback: string) {
  const keys = ["client_id", "redirect_uri", "response_type", "scope", "state", "nonce", "code_challenge", "code_challenge_method"];
  for (const key of keys) if (params.getAll(key).length > 1) throw new Error("duplicate_parameter");
  if (params.get("client_id") !== clientId || params.get("redirect_uri") !== callback || params.get("response_type") !== "code") throw new Error("invalid_client");
  const state = z.string().min(16).max(4096).parse(params.get("state"));
  const scope = (params.get("scope") ?? "").split(" ").filter(Boolean);
  if (!scope.includes("openid") || scope.some(s => !["openid", "profile"].includes(s))) throw new Error("invalid_scope");
  const challenge = opaqueSchema.parse(params.get("code_challenge"));
  if (params.get("code_challenge_method") !== "S256") throw new Error("invalid_pkce");
  const nonce = z.string().min(1).max(512).optional().parse(params.get("nonce") ?? undefined);
  return { state, nonce: nonce ?? null, challenge };
}

export const botUpdateSchema = z.object({
  update_id: z.number().int().nonnegative(),
  message: z.object({
    text: z.string().max(200).optional(),
    chat: z.object({ id: z.number().int().positive(), type: z.literal("private") }),
    from: z.object({
      id: z.number().int().positive(),
      is_bot: z.literal(false),
      first_name: z.string().max(256),
      last_name: z.string().max(256).optional(),
      username: z.string().max(128).optional(),
    }),
    contact: z
      .object({
        phone_number: z.string().min(6).max(32),
        user_id: z.number().int().positive().optional(),
      })
      .optional(),
  }).optional(),
  callback_query: z.object({
    id: z.string().min(1).max(128),
    data: z.string().max(128).optional(),
    from: z.object({
      id: z.number().int().positive(),
      is_bot: z.literal(false),
      first_name: z.string().max(256),
      last_name: z.string().max(256).optional(),
      username: z.string().max(128).optional(),
    }),
    message: z.object({
      chat: z.object({ id: z.number().int().positive(), type: z.literal("private") }),
    }).optional(),
  }).optional(),
});
