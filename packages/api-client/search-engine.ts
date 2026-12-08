export type SearchDirectionMode = "auto" | "de" | "uz";
export type ResolvedDirection = "de" | "uz";

export interface SearchableWord {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  isPlural?: boolean;
  singularForm?: string | null;
  pos: string;
  cefr: string;
  translationUz: string;
  translationRu?: string | null;
  translationEn?: string | null;
  ipa?: string | null;
  plural?: string | null;
  frequencyRank?: number | null;
  audioUrl?: string | null;
}

export interface RankedSearchResult extends SearchableWord {
  score: number;
  matchType: "exact" | "prefix" | "contains" | "fuzzy";
}

export function normalizeQuery(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/ue/g, "u")
    .replace(/ß/g, "ss")
    .replace(/[‘’'`ʻ]/g, "'")
    .replace(/\s+/g, " ");
}

/**
 * Auto-detect whether a query is German or Uzbek based on diacritics,
 * script, and distinctive letter patterns.
 */
export function detectSearchDirection(
  query: string,
  explicit: SearchDirectionMode = "auto",
): ResolvedDirection {
  if (explicit === "de" || explicit === "uz") return explicit;
  const q = query.trim();
  if (!q) return "de";

  // German umlauts / eszett -> definitely German
  if (/[äöüßÄÖÜ]/.test(q)) return "de";
  // Leading German article -> German
  if (/^(der|die|das)\s+/i.test(q)) return "de";
  // Cyrillic or Uzbek apostrophe digraphs (o', g') or 'q'/'x' patterns -> Uzbek
  if (/[Ѐ-ӿ]/.test(q)) return "uz";
  if (/[ogOG][‘’'`ʻ]/.test(q)) return "uz";
  if (/(sh|ch|ng|oq|iq|moq|ish|lik|lar)$/i.test(q) && !/^(ich|dich|mich|buch|tisch|fisch|hoch|nach|auch|noch|doch|sich|licht|nicht)$/i.test(q)) {
    return "uz";
  }
  return "de";
}

function damerauLevenshtein(a: string, b: string, maxDist = 2): number {
  const alen = a.length;
  const blen = b.length;
  if (Math.abs(alen - blen) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(blen + 1);
  let curr = new Array<number>(blen + 1);
  for (let j = 0; j <= blen; j++) prev[j] = j;

  for (let i = 1; i <= alen; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= blen; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[blen];
}

export interface PreparedWord {
  raw: SearchableWord;
  normLemma: string;
  normUz: string;
  uzTokens: string[];
  freqBonus: number;
}

export function prepareSearchIndex(words: SearchableWord[]): PreparedWord[] {
  return words.map((w) => {
    const normLemma = normalizeQuery(w.lemma);
    const normUz = normalizeQuery(w.translationUz);
    const uzTokens = normUz
      .split(/[,;()/]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const rank = typeof w.frequencyRank === "number" && w.frequencyRank > 0
      ? w.frequencyRank
      : 10_000;
    // Higher frequency (smaller rank) yields higher bonus in [0, 50]
    const freqBonus = Math.max(0, 50 - Math.log10(rank + 1) * 12);
    return { raw: w, normLemma, normUz, uzTokens, freqBonus };
  });
}

/**
 * Ranks matches strictly:
 *   exact (1000+) > prefix (700+) > contains (400+) > fuzzy (100+)
 * with frequency_rank breaking ties cleanly inside every tier.
 */
export function searchPreparedIndex(
  index: PreparedWord[],
  query: string,
  direction: SearchDirectionMode = "auto",
  limit = 20,
): { direction: ResolvedDirection; results: RankedSearchResult[] } {
  const stripped = query.trim().replace(/^(der|die|das)\s+/i, "");
  const normQ = normalizeQuery(stripped);
  const resolvedDir = detectSearchDirection(query, direction);

  if (!normQ) {
    return { direction: resolvedDir, results: [] };
  }

  const maxFuzzy = normQ.length >= 5 ? 2 : normQ.length >= 3 ? 1 : 0;
  const scored: RankedSearchResult[] = [];

  for (let i = 0; i < index.length; i++) {
    const item = index[i];
    const primary = resolvedDir === "de" ? item.normLemma : item.normUz;
    const secondary = resolvedDir === "de" ? item.normUz : item.normLemma;

    let tierScore = 0;
    let matchType: RankedSearchResult["matchType"] | null = null;

    if (primary === normQ || (resolvedDir === "uz" && item.uzTokens.includes(normQ))) {
      tierScore = 1000;
      matchType = "exact";
    } else if (secondary === normQ || item.uzTokens.includes(normQ)) {
      tierScore = 980;
      matchType = "exact";
    } else if (primary.startsWith(normQ) || (resolvedDir === "uz" && item.uzTokens.some((t) => t.startsWith(normQ)))) {
      tierScore = 700;
      matchType = "prefix";
    } else if (secondary.startsWith(normQ)) {
      tierScore = 650;
      matchType = "prefix";
    } else if (primary.includes(normQ)) {
      tierScore = 400;
      matchType = "contains";
    } else if (secondary.includes(normQ)) {
      tierScore = 360;
      matchType = "contains";
    } else if (maxFuzzy > 0) {
      const dist = damerauLevenshtein(normQ, item.normLemma, maxFuzzy);
      if (dist <= maxFuzzy) {
        tierScore = 200 - dist * 40;
        matchType = "fuzzy";
      } else if (resolvedDir === "uz") {
        for (const tok of item.uzTokens) {
          const d = damerauLevenshtein(normQ, tok, maxFuzzy);
          if (d <= maxFuzzy) {
            tierScore = 180 - d * 40;
            matchType = "fuzzy";
            break;
          }
        }
      }
    }

    if (matchType) {
      scored.push({
        ...item.raw,
        score: tierScore + item.freqBonus,
        matchType,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    direction: resolvedDir,
    results: scored.slice(0, limit),
  };
}
