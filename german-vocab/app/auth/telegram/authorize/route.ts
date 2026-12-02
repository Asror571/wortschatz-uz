import { cookies } from "next/headers";
import { authorizationInput, digest, opaque, oauthWindowSeconds } from "@/lib/auth/bot-code";
import { botConfig, botCookie, noStore } from "@/lib/auth/bot-server";
import { rateLimit } from "@/lib/auth/http";
import { createAdmin } from "@/lib/supabase/admin";
export async function GET(request: Request) {
  try {
    const cfg = botConfig();
    const input = authorizationInput(new URL(request.url).searchParams, cfg.clientId, cfg.callback);
    if (!(await rateLimit(request, "bot-authorize", 10))) return Response.json({ error: "rate_limit" }, { status: 429, headers: noStore });
    const id = opaque(), browser = opaque();
    const { error } = await createAdmin().from("telegram_login_transactions").insert({ id, browser_hash: digest(browser), state: input.state, nonce: input.nonce, challenge: input.challenge, expires_at: new Date(Date.now() + oauthWindowSeconds * 1000).toISOString() });
    if (error) throw new Error("database");
    const reqOrigin = new URL(request.url).origin;
    (await cookies()).set(botCookie, `${id}.${browser}`, { httpOnly: true, secure: reqOrigin.startsWith("https:"), sameSite: "lax", path: "/auth/telegram", maxAge: oauthWindowSeconds });
    return new Response(null, { status: 303, headers: { ...noStore, Location: `${reqOrigin}/auth/telegram/code` } });
  } catch { return Response.json({ error: "invalid_request" }, { status: 400, headers: noStore }); }
}
