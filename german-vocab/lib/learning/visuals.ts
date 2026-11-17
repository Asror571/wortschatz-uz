import type { Word } from "./schema";
/** Exact, manually inspected visual associations; never infer an image from word similarity. */
const visuals: Record<string, { asset: string; article: Word["article"] }> = {
  Bett: { asset: "bed", article: "das" },
  Tisch: { asset: "table", article: "der" },
  Sofa: { asset: "sofa", article: "das" },
  Flugzeug: { asset: "plane", article: "das" },
  Bus: { asset: "bus", article: "der" },
  Brot: { asset: "bread", article: "das" },
  Buch: { asset: "book", article: "das" },
  Apfel: { asset: "apple", article: "der" },
  Schlüssel: { asset: "key", article: "der" },
  Katze: { asset: "cat", article: "die" },
  Hund: { asset: "dog", article: "der" },
  Stuhl: { asset: "chair", article: "der" },
  Baum: { asset: "tree", article: "der" },
  Sonne: { asset: "sun", article: "die" },
  Handy: { asset: "phone", article: "das" },
};
export function visualFor(
  word: Pick<Word, "lemma" | "article" | "pos">,
): string | null {
  const value = visuals[word.lemma];
  return word.pos === "noun" && value && value.article === word.article
    ? `/vocabulary/${value.asset}.png`
    : null;
}
