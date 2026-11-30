import {
  mobileEventSchema,
  mobileProfileSchema,
  cloudSchema,
} from "../shared/mobile/schema";
import { z } from "zod";
import { type Word, type ExerciseMode } from "../shared/learning/schema";
import { scheduleReview } from "../shared/srs/sm2";
import { review, tashkentDay, type SrsState, buildQueue } from "../shared/srs";
import { evaluate } from "../shared/learning/exercises";
export const nativeEventSchema = mobileEventSchema;
export type NativeEvent = z.infer<typeof nativeEventSchema>;
const resultSchema = z.object({
  correct: z.boolean(),
  score: z.union([z.literal(0), z.literal(0.5), z.literal(1)]),
  issues: z.array(
    z.enum([
      "missingArticle",
      "wrongArticle",
      "nounCapitalization",
      "spellingAlternative",
    ]),
  ),
  expected: z.string(),
});
export const sessionSchema = z.object({
  id: z.string(),
  title: z.string(),
  queue: z.array(z.uuid()).max(40),
  preview: z.array(z.uuid()).max(20),
  stage: z.enum(["preview", "exercise", "feedback", "done"]),
  kind: z.enum(["study", "article"]),
  practice: z.boolean(),
  results: z.record(z.string(), z.boolean()),
  retries: z.record(z.string(), z.number()),
  feedback: resultSchema.nullable(),
  mode: z.enum(["auto", "typing", "flashcard"]),
  initial: z.number().int().min(1).max(20),
});
export type NativeSession = z.infer<typeof sessionSchema>;
export const localSchema = z.object({
  version: z.literal(1),
  events: z.array(nativeEventSchema).max(5000),
  stars: z.array(z.uuid()).max(2000),
  goal: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  draft: sessionSchema.nullable(),
  profile: mobileProfileSchema.optional(),
  profile_dirty: z.boolean().optional(),
  goal_dirty: z.boolean().optional(),
  star_pending: z.record(z.uuid(), z.boolean()).optional(),
  synced_ids: z.array(z.uuid()).max(5000).optional(),
  cloud: cloudSchema.optional(),
});
export type LocalData = z.infer<typeof localSchema>;
export const emptyLocal: LocalData = {
  version: 1,
  events: [],
  stars: [],
  goal: 10,
  draft: null,
};
export function eventResult(
  word: Word,
  event: Pick<NativeEvent, "kind" | "mode" | "answer" | "typing_mode">,
) {
  return event.kind === "article"
    ? {
        correct: event.answer === word.article,
        score: (event.answer === word.article ? 1 : 0) as 0 | 1,
        issues: [],
        expected: word.article ?? "",
      }
    : evaluate(word, event.mode, event.answer, event.typing_mode);
}
export function derive(
  events: readonly NativeEvent[],
  words: readonly Word[],
  kind: "study" | "article" = "study",
  base: Readonly<Record<string, SrsState>> = {},
) {
  const byId = new Map(words.map((w) => [w.id, w])),
    states: Record<string, SrsState> = { ...base },
    seen = new Set<string>();
  for (const event of events) {
    const word = byId.get(event.word_id),
      key = event.session_id + ":" + event.word_id;
    if (!word || event.kind !== kind || seen.has(key)) continue;
    seen.add(key);
    states[word.id] =
      kind === "article"
        ? review(
            states[word.id] ?? null,
            eventResult(word, event).correct,
            new Date(event.created_at),
          )
        : scheduleReview(
            states[word.id] ?? null,
            eventResult(word, event).correct,
            new Date(event.created_at),
            event,
          );
  }
  return states;
}
export function todayNew(events: readonly NativeEvent[], now: Date) {
  const first = new Set<string>();
  let count = 0;
  for (const e of events) {
    if (e.kind !== "study" || first.has(e.word_id)) continue;
    first.add(e.word_id);
    if (tashkentDay(new Date(e.created_at)) === tashkentDay(now)) count++;
  }
  return count;
}
export function plan(words: Word[], data: LocalData, now: Date) {
  return buildQueue(
    words,
    deriveData(data, words),
    now,
    Math.max(0, data.goal - todayNewData(data, now)),
  ).slice(0, 5);
}
export function modeFor(session: NativeSession): ExerciseMode {
  if (session.mode !== "auto") return session.mode;
  return session.kind === "article"
    ? "typing"
    : session.retries[session.queue[0]]
      ? "typing"
      : (["multiple_choice_de_uz", "multiple_choice_uz_de", "typing"] as const)[
          Object.keys(session.results).length % 3
        ];
}

export function deriveData(
  data: LocalData,
  words: readonly Word[],
  kind: "study" | "article" = "study",
) {
  const rows =
    kind === "article" ? data.cloud?.article_states : data.cloud?.states;
  const base = Object.fromEntries((rows ?? []).map((s) => [s.word_id, s]));
  const synced = new Set(data.synced_ids ?? []);
  return derive(
    data.events.filter((e) => !synced.has(e.id) && !(e.imported_guest && base[e.word_id])),
    words,
    kind,
    base,
  );
}
export function todayNewData(data: LocalData, now: Date) {
  if (!data.cloud) return todayNew(data.events, now);
  const baseline =
    data.cloud.daily.find((d) => d.date === tashkentDay(now))?.new_words ?? 0;
  const synced = new Set(data.synced_ids ?? []),
    known = new Set(data.cloud.states.map((s) => s.word_id));
  let count = baseline;
  for (const e of data.events) {
    if (e.kind !== "study" || known.has(e.word_id) || synced.has(e.id))
      continue;
    known.add(e.word_id);
    if (tashkentDay(new Date(e.created_at)) === tashkentDay(now)) count++;
  }
  return count;
}
export function accountKey(userId?: string) {
  return userId
    ? `wortschatz.native.account.v1.${z.uuid().parse(userId)}`
    : "wortschatz.native.pilot.v1";
}
export function importGuest(account: LocalData, guest: LocalData): LocalData {
  const known = new Set([
      ...account.events.map((e) => e.id),
      ...(account.synced_ids ?? []),
    ]),
    events = [
      ...account.events,
      ...guest.events.filter((e) => !known.has(e.id)).map(e=>({...e,imported_guest:true})),
    ];
  return localSchema.parse({
    ...account,
    events: events.sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
    ),
    stars: [...new Set([...account.stars, ...guest.stars])],
    star_pending: {
      ...account.star_pending,
      ...Object.fromEntries(guest.stars.map((id) => [id, true])),
    },
    profile: account.profile ?? guest.profile,
    profile_dirty:
      account.profile_dirty || (!account.profile && !!guest.profile),
  });
}
