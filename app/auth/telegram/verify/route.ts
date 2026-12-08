import { cookies } from "next/headers";
import { z } from "zod";
import { botCodeSchema, codeDigest, digest, opaque } from "@/lib/auth/bot-code";
import { botConfig, botCookie, browserTransaction, limitedBody, noStore } from "@/lib/auth/bot-server";
import { appOrigin, rateLimit, sameOrigin } from "@/lib/auth/http";
import { createAdmin } from "@/lib/supabase/admin";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "origin" }, { status: 403, headers: noStore });
  try {
    if ((request.headers.get("content-length") && Number(request.headers.get("content-length")) > 1024) || !(await rateLimit(request, "bot-verify", 15))) throw new Error("invalid");
    const { code } = z.object({ code: botCodeSchema }).strict().parse(JSON.parse(await limitedBody(request, 1024)));
    const cfg = botConfig(), transaction = await browserTransaction();
    if (!transaction) throw new Error("invalid");
    const authorization = opaque();
    const { data, error } = await createAdmin().rpc("approve_telegram_login", { p_id: transaction.id, p_browser_hash: digest(transaction.browser), p_code_hash: codeDigest(cfg.pepper, transaction.id, code), p_authorization_hash: digest(authorization) });
    if (error || typeof data !== "string" || !data) throw new Error("invalid");
    const target = data === "enrolled" ? new URL("/login?bot=connected", new URL(cfg.issuer).origin) : new URL(cfg.callback);
    if (data !== "enrolled") { target.searchParams.set("code", authorization); target.searchParams.set("state", data); }
    (await cookies()).set(botCookie, "", { httpOnly: true, secure: appOrigin().startsWith("https:"), sameSite: "lax", path: "/auth/telegram", maxAge: 0 });
    return Response.json({ url: target.toString() }, { headers: noStore });
  } catch { return Response.json({ error: "invalid_or_expired_code" }, { status: 400, headers: noStore }); }
}
