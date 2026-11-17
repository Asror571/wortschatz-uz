import { z } from "zod";
import type { Catalog, Word } from "../learning/schema";
import { categoryWords } from "../learning/insights";
export type Selection = {
  categoryIds: string[];
  article: "der" | "die" | "das" | null;
  reviewOnly: boolean;
  personal: "saved" | "difficult" | "new" | null;
};
export const emptySelection: Selection = {
  categoryIds: [],
  article: null,
  reviewOnly: false,
  personal: null,
};
export function selectWords(
  catalog: Catalog,
  selection: Selection,
  states: Readonly<Record<string, { lapses: number }>>,
  saved: readonly string[] = catalog.saved_ids,
): Word[] {
  const chosen = new Set(
    selection.categoryIds.flatMap((id) => {
      const category = catalog.categories.find((c) => c.id === id);
      return category ? categoryWords(category, catalog).map((w) => w.id) : [];
    }),
  );
  const ordered = selection.categoryIds.length
    ? selection.categoryIds.flatMap((id) => {
        const c = catalog.categories.find((c) => c.id === id);
        return c ? categoryWords(c, catalog) : [];
      })
    : catalog.words;
  const seen = new Set<string>();
  return ordered.filter((w) => {
    if (seen.has(w.id) || (!catalog.user && w.lektion !== 1)) return false;
    seen.add(w.id);
    return (
      (!selection.categoryIds.length || chosen.has(w.id)) &&
      (!selection.article ||
        (w.pos === "noun" && !w.pl_only && w.article === selection.article)) &&
      (!selection.personal ||
        (selection.personal === "saved"
          ? saved.includes(w.id)
          : selection.personal === "new"
            ? !states[w.id]
            : (states[w.id]?.lapses ?? 0) > 0))
    );
  });
}
export function readSelection(
  params: Record<string, string | undefined>,
): Selection {
  const ids = (params.categories ?? params.category ?? "")
    .split(",")
    .filter(Boolean)
    .filter((id) => z.uuid().safeParse(id).success);
  return {
    categoryIds: [...new Set(ids)].slice(0, 30),
    article:
      params.article === "der" ||
      params.article === "die" ||
      params.article === "das"
        ? params.article
        : null,
    reviewOnly: params.review === "1",
    personal:
      params.personal === "saved" ||
      params.personal === "difficult" ||
      params.personal === "new"
        ? params.personal
        : null,
  };
}
export function sessionHref(
  selection: Selection,
  extra: Record<string, string> = {},
) {
  const q = new URLSearchParams();
  if (selection.categoryIds.length)
    q.set(
      selection.categoryIds.length === 1 ? "category" : "categories",
      selection.categoryIds.join(","),
    );
  if (selection.article) q.set("article", selection.article);
  if (selection.reviewOnly) q.set("review", "1");
  if (selection.personal) q.set("personal", selection.personal);
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return `/study/session${q.size ? "?" + q : ""}`;
}
export function collectionHref(category: Catalog["categories"][number]) {
  return category.type === "topic"
    ? `/study/categories/${encodeURIComponent(category.slug)}`
    : `/study/lessons/${category.id}`;
}
export function safeReturn(value: string | undefined, fallback = "/words") {
  return value?.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\r\n]/u.test(value) &&
    ["/study", "/words", "/profile", "/games", "/progress"].some(
      (prefix) =>
        value === prefix ||
        value.startsWith(prefix + "/") ||
        value.startsWith(prefix + "?"),
    )
    ? value
    : fallback;
}
export function collectionProgress(
  words: readonly Word[],
  states: Readonly<Record<string, { mastered: boolean }>>,
) {
  const seen = words.filter((w) => states[w.id]).length;
  return {
    seen,
    total: words.length,
    mastered: words.filter((w) => states[w.id]?.mastered).length,
    percent: words.length ? Math.round((seen / words.length) * 100) : 0,
  };
}
