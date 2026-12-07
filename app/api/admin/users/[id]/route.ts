import { NextResponse } from "next/server";
import { z } from "zod";
import { staffIdentity } from "@/lib/admin/access";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError } from "@/lib/auth/http";
import { tashkentDay } from "@/lib/srs";

const uuidSchema = z.string().uuid();

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "super_admin";
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const identity = await staffIdentity(request);
  if (!identity || !isAdminRole(identity.role)) {
    return jsonError("forbidden", 403);
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return jsonError("invalid_user_id", 400);
  }

  try {
    const admin = createAdmin();
    const start14d = tashkentDay(new Date(Date.now() - 13 * 86_400_000));

    const [eventsRes, statsRes, wordsStateRes, essaysRes] = await Promise.all([
      admin
        .from("xp_events")
        .select("id,type,source_type,amount,created_at")
        .eq("user_id", id)
        .order("created_at", { ascending: false })
        .limit(20),
      admin
        .from("daily_stats")
        .select("date,xp,new_words,reviews,minutes")
        .eq("user_id", id)
        .gte("date", start14d)
        .order("date", { ascending: false }),
      admin
        .from("user_word_state")
        .select("word_id,mastered", { count: "exact" })
        .eq("user_id", id)
        .limit(500),
      Promise.resolve(
        admin
          .from("essays")
          .select("id", { count: "exact", head: true })
          .eq("user_id", id),
      ).catch(() => ({ count: 0 })),
    ]);

    const wordRows = (wordsStateRes.data ?? []) as Array<{ mastered?: boolean }>;
    const masteredWords = wordRows.filter((w) => w.mastered).length;

    return NextResponse.json(
      {
        xpEvents: eventsRes.data ?? [],
        dailyStats: statsRes.data ?? [],
        trackedWords: wordsStateRes.count ?? wordRows.length,
        masteredWords,
        essaysCount: essaysRes.count ?? 0,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("unavailable", 503);
  }
}
