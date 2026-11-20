import { z } from "zod";
import { eventSchema, type ReviewEvent, type Word } from "./schema";
import { scheduleReview } from "../srs/sm2";
import { type SrsState, tashkentDay } from "../srs";
import { evaluate } from "./exercises";
export const GUEST_KEY = "nemischa.guest.v1";
export const guestSchema = z.object({
  version: z.literal(1),
  events: z.array(eventSchema).max(2000),
});
export function readGuest(value: string | null): ReviewEvent[] {
  try {
    return guestSchema.parse(JSON.parse(value ?? "null")).events;
  } catch {
    return [];
  }
}
export function guestStates(
  events: readonly ReviewEvent[],
  words: readonly Word[],
): Record<string, SrsState> {
  const states: Record<string, SrsState> = {};
  const seen = new Set<string>();
  const byId = new Map(
    words.filter((w) => w.lektion === 1).map((w) => [w.id, w]),
  );
  for (const event of [...events].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )) {
    const word = byId.get(event.word_id);
    if (!word || seen.has(event.id)) continue;
    seen.add(event.id);
    states[word.id] = scheduleReview(
      states[word.id] ?? null,
      evaluate(word, event.mode, event.answer, event.typing_mode).correct,
      new Date(event.created_at),
      event,
    );
  }
  return states;
}
export function guestDaily(
  events: readonly ReviewEvent[],
  now: Date,
): { new_words: number; reviews: number; correct: number } {
  const all = new Set<string>();
  const ids = new Set<string>();
  let newWords = 0,
    reviews = 0;
  for (const event of events) {
    if (ids.has(event.id)) continue;
    ids.add(event.id);
    const fresh = !all.has(event.word_id);
    all.add(event.word_id);
    if (tashkentDay(new Date(event.created_at)) === tashkentDay(now)) {
      reviews++;
      if (fresh) newWords++;
    }
  }
  return { new_words: newWords, reviews, correct: 0 };
}
