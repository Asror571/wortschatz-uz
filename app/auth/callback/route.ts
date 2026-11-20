import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, rateLimit } from "@/lib/auth/http";
export async function GET(request: Request) {
  try {
    if (!(await rateLimit(request, "callback", 30))) throw new Error("rate");
    const code = new URL(request.url).searchParams.get("code");
    if (!code) throw new Error("code");
    const client = await createClient();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return NextResponse.redirect(`${appOrigin()}/auth/complete`);
  } catch {
    return NextResponse.redirect(`${appOrigin()}/login?error=auth`);
  }
}
