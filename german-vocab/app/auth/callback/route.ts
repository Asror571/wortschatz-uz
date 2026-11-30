import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, rateLimit } from "@/lib/auth/http";
export async function GET(request: Request) {
  try {
    if (!(await rateLimit(request, "callback", 30))) throw new Error("rate");
    const params = new URL(request.url).searchParams;
    if (params.has("error")) {
      const value = params.get("error_code") ?? "provider_error";
      console.warn("social_auth_callback", { code: /^[a-z_]{1,80}$/.test(value) ? value : "provider_error" });
    }
    if (params.has("error") || params.getAll("code").length !== 1) throw new Error("callback");
    const code = params.get("code");
    if (!code) throw new Error("code");
    const client = await createClient();
    const jar = await cookies();
    const expected = jar.get("auth-link-user")?.value;
    jar.set("auth-link-user", "", { path: "/auth/callback", maxAge: 0 });
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw error;
    if (expected && data.user?.id !== expected) {
      await client.auth.signOut({ scope: "local" });
      throw new Error("identity");
    }
    return NextResponse.redirect(`${appOrigin()}/auth/complete`);
  } catch {
    return NextResponse.redirect(`${appOrigin()}/login?error=auth`);
  }
}
