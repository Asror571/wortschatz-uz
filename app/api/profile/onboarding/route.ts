import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const onboardingProfileSchema = z.object({
  goal: z.string().trim().min(1).max(64),
  level: z.enum(["A0", "A1", "A2", "B1", "B2", "placement"]),
  daily_goal_minutes: z.number().int().min(5).max(120),
  reminder_time: z.string().trim().max(16).nullable().optional(),
  theme_mode: z.enum(["light", "dark", "system"]).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = onboardingProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Noto‘g‘ri ma’lumot" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, persisted: "guest" });
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        goal: parsed.data.goal,
        cefr_level: parsed.data.level,
        daily_goal_minutes: parsed.data.daily_goal_minutes,
        reminder_time: parsed.data.reminder_time ?? null,
        theme_mode: parsed.data.theme_mode ?? "system",
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, persisted: "account" });
  } catch {
    return NextResponse.json({ ok: true, persisted: "guest" });
  }
}
