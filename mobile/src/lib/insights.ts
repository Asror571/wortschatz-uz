import { tashkentDay } from "../shared/srs";
import { currentStreak } from "../shared/learning/progress";
import { eventResult, deriveData, type LocalData } from "./core";
import type { Word } from "../shared/learning/schema";
export const badgeIds = [
  "mobile-first-answer",
  "mobile-ten-words",
  "mobile-hundred-words",
  "mobile-seven-days",
  "mobile-article-twenty",
] as const;
export function insights(data: LocalData, words: readonly Word[], now: Date) {
  const byId = new Map(words.map((w) => [w.id, w])),
    synced = new Set(data.synced_ids ?? []),
    seen = new Set<string>();
  const events = data.events.filter((e) => {
    const key = `${e.kind}:${e.session_id}:${e.word_id}`;
    if (
      seen.has(key) ||
      seen.has(e.id) ||
      synced.has(e.id) ||
      !byId.has(e.word_id) || (e.imported_guest && (e.kind==="study"?data.cloud?.states:data.cloud?.article_states)?.some(s=>s.word_id===e.word_id))
    )
      return false;
    seen.add(key);
    seen.add(e.id);
    return true;
  });
  const days = new Map(
    (data.cloud?.daily ?? []).map((d) => [d.date, { ...d }]),
  );
  for (const e of events) {
    const day = tashkentDay(new Date(e.created_at)),
      result = eventResult(byId.get(e.word_id)!, e);
    const row = days.get(day) ?? {
      date: day,
      xp: 0,
      reviews: 0,
      correct: 0,
      new_words: 0,
      minutes: 0,
      article_reviews: 0,
      article_correct: 0,
      article_new_words: 0,
    };
    row.xp += result.correct ? 10 : 0;
    row.minutes += e.response_ms / 60000;
    if (e.kind === "study") {
      row.reviews++;
      row.correct += result.correct ? 1 : 0;
    } else {
      row.article_reviews++;
      row.article_correct += result.correct ? 1 : 0;
    }
    days.set(day, row);
  }
  const all = [...days.values()],
    today = days.get(tashkentDay(now)),
    reviews = all.reduce((n, d) => n + d.reviews + d.article_reviews, 0),
    correct = all.reduce((n, d) => n + d.correct + d.article_correct, 0),
    xp = all.reduce((n, d) => n + d.xp, 0),
    streak = currentStreak(
      all.filter((d) => d.reviews + d.article_reviews > 0).map((d) => d.date),
      now,
    );
  const count = Object.keys(deriveData(data, words)).length,
    articleCorrect = all.reduce((n, d) => n + d.article_correct, 0);
  const active = all
    .filter((d) => d.reviews + d.article_reviews > 0)
    .map((d) => d.date)
    .sort();
  let longest = 0,
    run = 0,
    last = "";
  for (const day of active) {
    run =
      last &&
      Date.parse(`${day}T00:00:00+05:00`) -
        Date.parse(`${last}T00:00:00+05:00`) ===
        86400000
        ? run + 1
        : 1;
    longest = Math.max(longest, run);
    last = day;
  }
  const localEarned = badgeIds.filter(
    (_, i) =>
      [
        reviews >= 1,
        count >= 10,
        count >= 100,
        longest >= 7,
        articleCorrect >= 20,
      ][i],
  );
  const earned = data.cloud ? data.cloud.badges : localEarned;
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const date = tashkentDay(new Date(now.getTime() - (6 - i) * 86400000));
    return {
      date,
      count:
        (days.get(date)?.reviews ?? 0) + (days.get(date)?.article_reviews ?? 0),
    };
  });

  return {
    xp,
    level: 1 + Math.floor(xp / 100),
    reviews,
    correct,
    accuracy: reviews ? Math.round((correct / reviews) * 100) : null,
    streak,
    count,
    earned,
    weekly,
    todayMinutes: today?.minutes ?? 0,
    missions: [
      {
        done: Math.min(
          5,
          (today?.reviews ?? 0) + (today?.article_reviews ?? 0),
        ),
        target: 5,
      },
      {
        done: Math.min(
          3,
          (today?.correct ?? 0) + (today?.article_correct ?? 0),
        ),
        target: 3,
      },
      { done: Math.min(1, today?.article_reviews ?? 0), target: 1 },
    ],
  };
}
