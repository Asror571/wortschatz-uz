import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    wordId: z.string().min(1),
    lemma: z.string().min(1),
  }),
  z.object({
    action: z.literal("master"),
    wordId: z.string().min(1),
    mastered: z.boolean(),
  }),
  z.object({
    action: z.literal("add_to_group"),
    wordId: z.string().min(1),
    groupTitle: z.string().trim().min(1).max(60),
  }),
  z.object({
    action: z.literal("report"),
    wordId: z.string().min(1),
    reason: z.enum(["translation", "article", "pronunciation", "other"]),
    comment: z.string().trim().max(2000).optional(),
  }),
]);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(body);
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

    if (!user || !UUID_RE.test(parsed.data.wordId)) {
      // Guest mode or curated non-UUID word: client persists locally and merges on sign-up
      return NextResponse.json({ ok: true, persisted: "local" });
    }
    if (!(await rateLimit(request, `word-state:${user.id}`, 60))) {
      return jsonError("rateLimit", 429);
    }

    if (parsed.data.action === "save") {
      await supabase.from("user_word_state").upsert(
        {
          user_id: user.id,
          word_id: parsed.data.wordId,
          box: 0,
          due_at: new Date().toISOString(),
        },
        { onConflict: "user_id,word_id", ignoreDuplicates: true },
      );
      await supabase
        .from("saved_words")
        .upsert(
          { user_id: user.id, word_id: parsed.data.wordId },
          { onConflict: "user_id,word_id" },
        );
      return NextResponse.json({ ok: true, persisted: "account", box: 0 });
    }

    if (parsed.data.action === "master") {
      await supabase.from("user_word_state").upsert(
        {
          user_id: user.id,
          word_id: parsed.data.wordId,
          box: parsed.data.mastered ? 5 : 1,
          correct_streak: parsed.data.mastered ? 2 : 0,
          mastered: parsed.data.mastered,
          last_reviewed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,word_id" },
      );
      return NextResponse.json({ ok: true, persisted: "account" });
    }

    if (parsed.data.action === "add_to_group") {
      const { data: existingGroup } = await supabase
        .from("word_groups")
        .select("id")
        .eq("user_id", user.id)
        .eq("title", parsed.data.groupTitle)
        .maybeSingle();

      let groupId = existingGroup?.id as string | undefined;
      if (!groupId) {
        const { data: created } = await supabase
          .from("word_groups")
          .insert({ user_id: user.id, title: parsed.data.groupTitle })
          .select("id")
          .single();
        groupId = created?.id as string | undefined;
      }
      if (groupId) {
        await supabase.from("group_words").upsert(
          { group_id: groupId, word_id: parsed.data.wordId },
          { onConflict: "group_id,word_id" },
        );
      }
      return NextResponse.json({ ok: true, persisted: "account", groupId });
    }

    if (parsed.data.action === "report") {
      await supabase.from("reports").insert({
        user_id: user.id,
        word_id: parsed.data.wordId,
        reason: parsed.data.reason,
        comment: parsed.data.comment ?? null,
      });
      return NextResponse.json({ ok: true, persisted: "account" });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, persisted: "local" });
  }
}
