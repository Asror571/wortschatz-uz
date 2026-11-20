import type { Catalog, Word } from "./schema";
import type { SrsState } from "../srs";
import { tashkentDay } from "../srs";
export function categoryWords(
  category: Catalog["categories"][number],
  catalog: {
    words: readonly Word[];
    links: readonly {
      word_id: string;
      category_id: string;
      sort_order?: number;
    }[];
  },
): Word[] {
  const linked = new Map(
    catalog.links
      .filter((link) => link.category_id === category.id)
      .map((link) => [link.word_id, link.sort_order ?? 0]),
  );
  const words = catalog.words.filter((w) =>
    category.type === "lesson"
      ? category.slug === `lektion-${w.lektion}`
      : linked.has(w.id),
  );
  return category.type === "lesson"
    ? words
    : words.sort((a, b) => (linked.get(a.id) ?? 0) - (linked.get(b.id) ?? 0));
}
export function learningInsights(
  words: readonly Word[],
  states: Readonly<Record<string, SrsState>>,
  now: Date,
) {
  const entries = words.flatMap((w) =>
    states[w.id] ? [{ word: w, state: states[w.id] }] : [],
  );
  const due = entries
    .filter((e) => Date.parse(e.state.due_at) <= now.getTime())
    .sort((a, b) => Date.parse(a.state.due_at) - Date.parse(b.state.due_at));
  const future = entries
    .filter((e) => Date.parse(e.state.due_at) > now.getTime())
    .sort((a, b) => Date.parse(a.state.due_at) - Date.parse(b.state.due_at));
  const next = future[0]?.state.due_at;
  const nextDays = next
    ? Math.max(
        1,
        Math.round(
          (Date.parse(tashkentDay(new Date(next))) -
            Date.parse(tashkentDay(now))) /
            86400000,
        ),
      )
    : null;
  return {
    seen: entries.length,
    fresh: words.length - entries.length,
    mastered: entries.filter((e) => e.state.mastered).length,
    due: due.map((e) => e.word),
    difficult: entries
      .filter((e) => e.state.lapses > 0)
      .sort((a, b) => b.state.lapses - a.state.lapses)
      .map((e) => e.word),
    boxes: [1, 2, 3, 4, 5].map(
      (box) => entries.filter((e) => e.state.box === box).length,
    ),
    nextDays,
  };
}
export function recommendedCategory(
  catalog: Catalog,
  states: Readonly<Record<string, SrsState>>,
  now: Date,
) {
  const categories = catalog.categories.filter(
    (c) =>
      categoryWords(c, catalog).length > 0 &&
      (catalog.user || c.slug === "lektion-1"),
  );
  const insights = learningInsights(catalog.words, states, now);
  for (const word of insights.due) {
    const category = categories.find((c) =>
      categoryWords(c, catalog).some((w) => w.id === word.id),
    );
    if (category) return category;
  }
  // Resume a started collection with unseen words before starting another one.
  return (
    categories.find((c) => {
      const words = categoryWords(c, catalog);
      return (
        words.some((w) => states[w.id]) && words.some((w) => !states[w.id])
      );
    }) ??
    categories.find((c) =>
      categoryWords(c, catalog).some((w) => !states[w.id]),
    ) ??
    null
  );
}
