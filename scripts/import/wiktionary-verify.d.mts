export interface WiktionaryEntry {
  lemma: string;
  pos: "noun" | "verb" | "adj" | "phrase";
  article: "der" | "die" | "das" | null;
  plural: string | null;
  ipa: string | null;
  englishGloss: string;
  commonsAudio: string | null;
  source: string;
  license: string;
}

export function extractWiktionaryEntry(raw: Record<string, unknown>): WiktionaryEntry | null;
export function parseFrequencyTsv(tsvText: string): Map<string, number>;
export function findTatoebaExamples(
  lemma: string,
  sentences: Array<{ id: string; de: string; en?: string; uz?: string }>,
  maxCount?: number,
): Array<{ id: string; de: string; en?: string; uz?: string }>;
export function verifyAgainstWiktionary(
  draft: { pos?: string; article?: string | null; plural?: string | null },
  wiktionaryEntry: { article?: string | null; plural?: string | null } | null,
): string | null;
