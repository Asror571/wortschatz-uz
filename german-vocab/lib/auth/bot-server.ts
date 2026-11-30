import "server-only";
import { createPrivateKey, createPublicKey, sign } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { serverEnv } from "@/lib/env/server";
import { publicEnv } from "@/lib/env/public";
import { createAdmin } from "@/lib/supabase/admin";
import { appOrigin } from "./http";
import { constantEqual, digest, opaqueSchema } from "./bot-code";

export const botCookie = "wortschatz-bot-login";
export const noStore = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
export async function limitedBody(request: Request, maximum: number) {
  const reader = request.body?.getReader(); if (!reader) return "";
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read(); if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maximum) { await reader.cancel(); throw new Error("body_too_large"); }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks).toString("utf8");
}
export function botConfig() {
  const e = serverEnv;
  if (e.TELEGRAM_CODE_ENABLED !== "true" || !e.TELEGRAM_BOT_TOKEN || !e.TELEGRAM_BOT_USERNAME || !e.TELEGRAM_WEBHOOK_SECRET || !e.TELEGRAM_CODE_PEPPER || !e.TELEGRAM_BRIDGE_CLIENT_ID || !e.TELEGRAM_BRIDGE_CLIENT_SECRET || !e.TELEGRAM_BRIDGE_PRIVATE_KEY) throw new Error("bot_unavailable");
  return { token: e.TELEGRAM_BOT_TOKEN, username: e.TELEGRAM_BOT_USERNAME, webhook: e.TELEGRAM_WEBHOOK_SECRET, pepper: e.TELEGRAM_CODE_PEPPER,
    clientId: e.TELEGRAM_BRIDGE_CLIENT_ID, clientSecret: e.TELEGRAM_BRIDGE_CLIENT_SECRET,
    privateKey: e.TELEGRAM_BRIDGE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    issuer: `${appOrigin()}/auth/telegram/oidc`, callback: `${publicEnv.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/callback` };
}
const transactionSchema = z.object({ id: opaqueSchema, browser_hash: z.string(), expires_at: z.string(), approved_at: z.string().nullable() });
export async function browserTransaction() {
  const raw = (await cookies()).get(botCookie)?.value ?? "";
  const [id, browser, ...extra] = raw.split(".");
  if (extra.length || !opaqueSchema.safeParse(id).success || !opaqueSchema.safeParse(browser).success) return null;
  const { data, error } = await createAdmin().from("telegram_login_transactions").select("id,browser_hash,expires_at,approved_at").eq("id", id).maybeSingle();
  const parsed = transactionSchema.safeParse(data);
  if (error || !parsed.success || parsed.data.approved_at || Date.parse(parsed.data.expires_at) <= Date.now() || !constantEqual(parsed.data.browser_hash, digest(browser))) return null;
  return { id, browser, expiresAt: parsed.data.expires_at };
}
export function signingKeys() {
  const privateKey = createPrivateKey(botConfig().privateKey);
  if (privateKey.asymmetricKeyType !== "rsa") throw new Error("RSA signing key required");
  const publicKey = createPublicKey(privateKey);
  const kid = digest(publicKey.export({ type: "spki", format: "pem" }).toString()).slice(0, 20);
  return { privateKey, kid, jwk: { ...publicKey.export({ format: "jwk" }), kid, use: "sig", alg: "RS256" } };
}
export function identityToken(claims: { sub: string; name: string; id: string; nonce: string | null }) {
  const cfg = botConfig(), keys = signingKeys(), now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT", kid: keys.kid })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ iss: cfg.issuer, aud: cfg.clientId, sub: claims.sub, name: claims.name, id: claims.id, iat: now, exp: now + 300, ...(claims.nonce ? { nonce: claims.nonce } : {}) })).toString("base64url");
  const data = `${header}.${payload}`;
  return `${data}.${sign("RSA-SHA256", Buffer.from(data), keys.privateKey).toString("base64url")}`;
}
