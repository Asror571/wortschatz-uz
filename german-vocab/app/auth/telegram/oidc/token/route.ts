import { z } from "zod";
import { constantEqual, digest, opaqueSchema, pkce } from "@/lib/auth/bot-code";
import { botConfig, identityToken, limitedBody, noStore } from "@/lib/auth/bot-server";
import { createAdmin } from "@/lib/supabase/admin";
export async function POST(request: Request) {
  let stage = "configuration";
  try {
    const cfg = botConfig();
    stage = "request_format";
    if (!(request.headers.get("content-type") ?? "").startsWith("application/x-www-form-urlencoded")) throw new Error("invalid");
    const body = await limitedBody(request, 8192);
    const form = new URLSearchParams(body);
    for (const key of ["client_id", "client_secret", "code", "grant_type", "redirect_uri", "code_verifier"]) if (form.getAll(key).length > 1) throw new Error("invalid");
    const header = request.headers.get("authorization");
    let id = form.get("client_id") ?? "", secret = form.get("client_secret") ?? "";
    if (header) {
      if (!header.startsWith("Basic ") || secret) throw new Error("invalid");
      const basic = Buffer.from(header.slice(6), "base64").toString(); const colon = basic.indexOf(":");
      if (colon < 0) throw new Error("invalid");
      const basicId = decodeURIComponent(basic.slice(0, colon));
      if (id && id !== basicId) throw new Error("invalid");
      id = basicId; secret = decodeURIComponent(basic.slice(colon + 1));
    }
    if (!constantEqual(id, cfg.clientId) || !constantEqual(secret, cfg.clientSecret)) { console.warn("telegram_code_exchange", { stage: "client_authentication" }); return Response.json({ error: "invalid_client" }, { status: 401, headers: noStore }); }
    stage = "grant_parameters";
    if (form.get("grant_type") !== "authorization_code" || form.get("redirect_uri") !== cfg.callback) throw new Error("invalid");
    const code = opaqueSchema.parse(form.get("code"));
    const verifier = z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/).parse(form.get("code_verifier"));
    stage = "grant_redemption";
    const { data, error } = await createAdmin().rpc("redeem_telegram_login", { p_authorization_hash: digest(code), p_challenge: pkce(verifier) });
    if (error) throw new Error("invalid");
    stage = "verified_claims";
    const claims = z.object({ sub: z.string().min(1), name: z.string(), id: z.string(), nonce: z.string().nullable() }).parse(data);
    stage = "signing";
    return Response.json({ token_type: "Bearer", expires_in: 300, access_token: opaqueSchema.parse(code), id_token: identityToken(claims) }, { headers: noStore });
  } catch { console.warn("telegram_code_exchange", { stage }); return Response.json({ error: "invalid_grant" }, { status: 400, headers: noStore }); }
}
