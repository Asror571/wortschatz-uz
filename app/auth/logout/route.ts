import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PANEL_ENTERED_COOKIE } from "@/lib/auth/panel-gate";
import { ONBOARDING_DONE_COOKIE } from "@/lib/auth/route-guard";
import { ADMIN_COOKIE_NAME } from "@/lib/admin/constants";
import { jsonError, sameOrigin, rateLimit } from "@/lib/auth/http";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "logout", 30)))
      return jsonError("rateLimit", 429);
    const client = await createClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) {
      console.warn("auth_logout_failed", { code: error.code ?? "auth", status: error.status ?? 0 });
      return jsonError("auth", 400);
    }
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    res.cookies.set(PANEL_ENTERED_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(ONBOARDING_DONE_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(ADMIN_COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
    return res;
  } catch {
    return jsonError("unavailable", 503);
  }
}
