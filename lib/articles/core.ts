import type { Word } from "../learning/schema";
import { buildQueue, review, tashkentDay, type SrsState } from "../srs";
import type {
  Article,
  ArticleRule,
  RuleLink,
  GameMode,
  ArticleEvent,
} from "./schema";
export function nounPool(words: readonly Word[]): Word[] {
  return words.filter(
    (w) => w.pos === "noun" && w.article !== null && !w.pl_only,
  );
}
function bare(value: string): string {
  return value
    .normalize("NFC")
    .trim()
    .replace(/^(der|die|das)\s+/u, "");
}
export function ruleMatches(
  word: Word,
  rule: ArticleRule,
  links: readonly RuleLink[],
): boolean {
  if (
    word.pos !== "noun" ||
    word.pl_only ||
    word.article !== rule.article ||
    rule.exceptions.some((exception) => bare(exception) === bare(word.lemma))
  )
    return false;
  if (rule.kind === "semantic")
    return links.some(
      (link) => link.word_id === word.id && link.rule_id === rule.id,
    );
  const suffix = rule.pattern.normalize("NFC").trim().replace(/^-+/u, "");
  return !!suffix && word.lemma.normalize("NFC").endsWith(suffix);
}
export function ruleFor(
  word: Word,
  rules: readonly ArticleRule[],
  links: readonly RuleLink[],
): ArticleRule | null {
  return rules.find((rule) => ruleMatches(word, rule, links)) ?? null;
}
export function gameWords(
  mode: GameMode,
  words: readonly Word[],
  states: Readonly<Record<string, SrsState>>,
  rules: readonly ArticleRule[],
  links: readonly RuleLink[],
  now: Date,
  newLimit: number,
  reviewLimit: number,
): Word[] {
  let eligible = nounPool(words);
  if (mode === "article_suffix")
    eligible = eligible.filter((word) =>
      rules.some(
        (rule) => rule.kind === "suffix" && ruleMatches(word, rule, links),
      ),
    );
  const queue = buildQueue(eligible, states, now, newLimit, reviewLimit);
  const unique = [...new Map(queue.map((word) => [word.id, word])).values()];
  if (mode === "article_baskets")
    return unique.length >= 10 ? unique.slice(0, 10) : [];
  return mode === "article_sprint" ? unique : unique.slice(0, 10);
}
export function articleScore(
  streak: number,
  correct: boolean,
  mode: GameMode,
): { streak: number; xp: number; bonus: number } {
  const next = correct ? streak + 1 : 0;
  const bonus = correct && mode === "article_sprint" && next % 5 === 0 ? 10 : 0;
  return { streak: next, xp: correct ? 10 + bonus : 0, bonus };
}
export function gradeArticle(
  expected: Article | null,
  answer: Article,
): boolean {
  return expected !== null && expected === answer;
}
export const SPRINT_MS = 60000;
export const MEMORY_MS = 3000;
export function sprintExpired(endsAt: string | null, now: Date): boolean {
  return endsAt !== null && now.getTime() >= Date.parse(endsAt);
}
export function memoryRevealing(
  revealUntil: string | null,
  now: Date,
): boolean {
  return revealUntil !== null && now.getTime() < Date.parse(revealUntil);
}
export function articleGuestStates(
  events: readonly ArticleEvent[],
  words: readonly Word[],
): Record<string, SrsState> {
  const map = new Map(
    nounPool(words)
      .filter((w) => w.lektion === 1)
      .map((w) => [w.id, w]),
  );
  const states: Record<string, SrsState> = {};
  const seen = new Set<string>();
  for (const event of [...events].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )) {
    const word = map.get(event.word_id);
    if (!word || seen.has(event.id)) continue;
    seen.add(event.id);
    states[word.id] = review(
      states[word.id] ?? null,
      gradeArticle(word.article, event.answer),
      new Date(event.created_at),
    );
  }
  return states;
}
export function articleDaily(events: readonly ArticleEvent[], now: Date) {
  const seenWords = new Set<string>();
  const seenEvents = new Set<string>();
  let new_words = 0,
    reviews = 0;
  for (const event of [...events].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )) {
    if (seenEvents.has(event.id)) continue;
    seenEvents.add(event.id);
    const fresh = !seenWords.has(event.word_id);
    seenWords.add(event.word_id);
    if (tashkentDay(new Date(event.created_at)) === tashkentDay(now)) {
      reviews++;
      if (fresh) new_words++;
    }
  }
  return { new_words, reviews, correct: 0 };
}
