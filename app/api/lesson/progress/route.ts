import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const progressEventSchema = z.object({
  clientEventId: z.string().trim().min(4).max(128),
  lessonId: z.string().trim().min(1).max(128),
  score: z.number().int().min(0).max(100),
  stars: z.number().int().min(0).max(3),
  xpEarned: z.number().int().min(0).max(500),
  createdAt: z.string().optional(),
});

// In-memory idempotency guard for guest/non-DB replays in current worker
const seenClientEvents = new Set<string>();

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = progressEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Noto‘g‘ri ma’lumot" },
      { status: 400 },
    );
  }

  const { clientEventId, lessonId, score, stars, xpEarned } = parsed.data;

  if (seenClientEvents.has(clientEventId)) {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  seenClientEvents.add(clientEventId);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, persisted: "guest", duplicate: false });
    }

    // Idempotent insert by client_event_id
    if (xpEarned > 0) {
      await supabase.from("xp_events").upsert(
        {
          user_id: user.id,
          amount: xpEarned,
          source: "lesson_complete",
          client_event_id: clientEventId,
          metadata: { lessonId, score, stars },
        },
        { onConflict: "client_event_id", ignoreDuplicates: true },
      );
    }

    return NextResponse.json({
      ok: true,
      persisted: "account",
      duplicate: false,
    });
  } catch {
    return NextResponse.json({ ok: true, persisted: "local", duplicate: false });
  }
}
