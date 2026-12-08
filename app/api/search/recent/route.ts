import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const postSchema = z.object({
  query: z.string().trim().min(1).max(120),
  direction: z.enum(["auto", "de", "uz"]).default("auto"),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ items: [], synced: false });
    }
    const { data } = await supabase
      .from("recent_searches")
      .select("query, direction, searched_at")
      .eq("user_id", user.id)
      .order("searched_at", { ascending: false })
      .limit(12);

    return NextResponse.json({ items: data ?? [], synced: true });
  } catch {
    return NextResponse.json({ items: [], synced: false });
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov" }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ ok: true, synced: false });
    }
    if (!(await rateLimit(request, `recent-search:${user.id}`, 40))) {
      return jsonError("rateLimit", 429);
    }

    await supabase.from("recent_searches").insert({
      user_id: user.id,
      query: parsed.data.query,
      direction: parsed.data.direction,
    });
    return NextResponse.json({ ok: true, synced: true });
  } catch {
    return NextResponse.json({ ok: true, synced: false });
  }
}
