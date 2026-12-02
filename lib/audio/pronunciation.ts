export type PronunciationFeedback = "excellent" | "good" | "retry";

export type PronunciationResult = {
  score: number;
  passed: boolean;
  feedback: PronunciationFeedback;
  matchedArticle: boolean;
  heard: string;
};

const ARTICLES = new Set(["der", "die", "das"]);

/** Normalize German speech recognition output for fair pronunciation scoring. */
export function normalizeGermanSpeech(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:"'„“”()\[\]—–-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function foldUmlauts(input: string): string {
  return input
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost,
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function similarity(a: string, b: string): number {
  const na = normalizeGermanSpeech(a);
  const nb = normalizeGermanSpeech(b);
  if (!na || !nb) return 0;
  const direct = 1 - levenshtein(na, nb) / Math.max(na.length, nb.length);
  const fa = foldUmlauts(na);
  const fb = foldUmlauts(nb);
  const folded = 1 - levenshtein(fa, fb) / Math.max(fa.length, fb.length);
  return Math.max(direct, folded);
}

/** Score a spoken German transcript against an expected word or phrase. */
export function scorePronunciation(
  expected: string,
  alternatives: readonly string[],
): PronunciationResult {
  const normExpected = normalizeGermanSpeech(expected);
  const parts = normExpected.split(" ");
  const hasArticle = parts.length > 1 && ARTICLES.has(parts[0]);
  const lemmaOnly = hasArticle ? parts.slice(1).join(" ") : normExpected;

  let bestScore = 0;
  let bestHeard = alternatives[0]?.trim() || "";
  let matchedArticle = !hasArticle;

  for (const alt of alternatives) {
    const clean = alt.trim();
    if (!clean) continue;
    const normAlt = normalizeGermanSpeech(clean);
    const fullSim = similarity(normExpected, normAlt);
    const lemmaSim = hasArticle ? similarity(lemmaOnly, normAlt) * 0.9 : fullSim;
    const candidateScore = Math.round(Math.max(fullSim, lemmaSim) * 100);
    if (candidateScore >= bestScore) {
      bestScore = candidateScore;
      bestHeard = clean;
      matchedArticle =
        !hasArticle || normAlt.split(" ")[0] === parts[0] || fullSim >= 0.85;
    }
  }

  const feedback: PronunciationFeedback =
    bestScore >= 82 ? "excellent" : bestScore >= 62 ? "good" : "retry";

  return {
    score: bestScore,
    passed: bestScore >= 62,
    feedback,
    matchedArticle,
    heard: bestHeard,
  };
}
