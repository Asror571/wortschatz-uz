import "server-only";
import { canReadWord } from "./access";
import { z } from "zod";
import { createClient } from "../supabase/server";
import { createAdmin } from "../supabase/admin";
import {
  wordSchema,
  stateSchema,
  settingsSchema,
  type ReviewEvent,
} from "./schema";
import { evaluate } from "./exercises";
import { scheduleReview, answerQuality } from "../srs/sm2";
import { tashkentDay } from "../srs";
export const WORD_COLUMNS =
  "image_url,visual_note_uz,id,lemma,source,level,article,pos,plural,plural_notation,translation_uz,example_de,example_uz,audio_word_url,audio_example_url,lektion,separable,sg_only,pl_only,verb_forms,source_url,source_revision,source_license";
export async function persistReview(
  userId: string,
  event: ReviewEvent,
  guestMerge = false,
  visibility: (id: string) => Promise<boolean> = canReadWord,
  nativeImport = false,
) {
  if (!(await visibility(event.word_id)))
    return { status: "unpublished" as const };
  const admin = createAdmin();
  const { data: rawWord, error: wordError } = await admin
    .from("words")
    .select(WORD_COLUMNS)
    .eq("id", event.word_id)
    .eq("status", "published")
    .maybeSingle();
  if (wordError) throw wordError;
  if (!rawWord) return { status: "unpublished" as const };
  const word = wordSchema.parse(rawWord);
  if (guestMerge && !nativeImport && word.lektion !== 1) return { status: "excluded" as const };
  const { data: rawProfile, error: profileError } = await admin
    .from("users")
    .select("settings")
    .eq("id", userId)
    .single();
  if (profileError) throw profileError;
  const settings = settingsSchema.parse(
    z.object({ settings: z.unknown() }).parse(rawProfile).settings,
  );
  const result = evaluate(
    word,
    event.mode,
    event.answer,
    guestMerge ? event.typing_mode : settings.typing_mode,
  );
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: rawState, error: stateError } = await admin
      .from("user_word_state")
      .select("*")
      .eq("user_id", userId)
      .eq("word_id", word.id)
      .maybeSingle();
    if (stateError) throw stateError;
    const previous = rawState ? stateSchema.parse(rawState) : null;
    // Merging local history replays at current server time. Existing account state is never regressed by stale guest reviews.
    if (guestMerge && previous) {
      const { data: seen, error: seenError } = await admin
        .from("review_log")
        .select("id")
        .eq("user_id", userId)
        .eq("client_event_id", event.id)
        .maybeSingle();
      if (seenError) throw seenError;
      if (seen) return { status: "duplicate" as const, result };
      const { data: accountHistory, error: accountError } = await admin
        .from("review_log")
        .select("id")
        .eq("user_id", userId)
        .eq("word_id", word.id)
        .eq("origin", "account")
        .limit(1);
      if (accountError) throw accountError;
      if (z.array(z.object({ id: z.string() })).parse(accountHistory).length)
        return { status: "existing" as const, result };
      const { data: guestHistory, error: guestError } = await admin
        .from("review_log")
        .select("id")
        .eq("user_id", userId)
        .eq("word_id", word.id)
        .eq("origin", "guest")
        .limit(1);
      if (guestError) throw guestError;
      if (!z.array(z.object({ id: z.string() })).parse(guestHistory).length)
        return { status: "existing" as const, result };
    }
    const now = new Date();
    const state = scheduleReview(previous, result.correct, now, event);
    const { data, error } = await admin.rpc("commit_word_review", {
      p_user_id: userId,
      p_word_id: word.id,
      p_event_id: event.id,
      p_mode: event.mode,
      p_correct: result.correct,
      p_response_ms: event.response_ms,
      p_at: now.toISOString(),
      p_expected_revision: previous?.revision ?? -1,
      p_state: {
        ...state,
        ...(event.scheduler_version || previous?.sm2
          ? {
              evidence: {
                scheduler_version: "sm2-v1",
                assisted: event.assisted ?? false,
                quality: answerQuality(result.correct, event),
              },
            }
          : {}),
      },
      p_origin: guestMerge ? "guest" : "account",
    });
    if (error) throw error;
    if (data === "conflict") continue;
    return {
      status: z.enum(["saved", "duplicate", "daily_limit"]).parse(data),
      result,
      state:
        data === "duplicate"
          ? previous
          : {
              ...state,
              word_id: word.id,
              revision: (previous?.revision ?? -1) + 1,
            },
      day: tashkentDay(now),
    };
  }
  return { status: "conflict" as const };
}
export async function currentUser() {
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  return { client, user: error ? null : data.user };
}
