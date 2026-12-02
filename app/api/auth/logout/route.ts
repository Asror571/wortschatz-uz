import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { appOrigin, jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    if (!(await rateLimit(request, "logout", 30))) {
      return jsonError("rateLimit", 429);
    }
    const client = await createClient();
    await client.auth.signOut({ scope: "local" });
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}

export async function GET() {
  try {
    const client = await createClient();
    await client.auth.signOut({ scope: "local" });
  } catch {
    // Still redirect cleanly to /login
  }
  return NextResponse.redirect(`${appOrigin()}/login`);
}
