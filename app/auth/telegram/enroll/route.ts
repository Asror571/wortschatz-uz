import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { botConfig, botCookie, noStore } from "@/lib/auth/bot-server";
import { digest, opaque, transactionSeconds } from "@/lib/auth/bot-code";
import { appOrigin, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "origin" }, { status: 403, headers: noStore });
  try {
    botConfig();
    if (!(await rateLimit(request, "bot-enroll", 5))) return Response.json({ error: "rate_limit" }, { status: 429, headers: noStore });
    const client = await createClient(); const { data, error } = await client.auth.getUser();
    if (error || !data.user) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
    const identity = data.user.identities?.find(i => i.provider === "custom:telegram");
    const subject = z.string().min(1).max(256).parse(identity?.identity_data?.sub);
    const id = opaque(), browser = opaque();
    const created = await createAdmin().from("telegram_login_transactions").insert({ id, browser_hash: digest(browser), state: opaque(), challenge: opaque(), enroll_user_id: data.user.id, enroll_subject: subject });
    if (created.error) throw new Error("database");
    (await cookies()).set(botCookie, `${id}.${browser}`, { httpOnly: true, secure: appOrigin().startsWith("https:"), sameSite: "lax", path: "/auth/telegram", maxAge: transactionSeconds });
    return Response.json({ url: `${appOrigin()}/auth/telegram/code` }, { headers: noStore });
  } catch { return Response.json({ error: "enrollment_unavailable" }, { status: 400, headers: noStore }); }
}
