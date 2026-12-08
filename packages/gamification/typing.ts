export interface TypingCheckResult {
  accepted: boolean;
  credit: 0 | 0.75 | 1;
  warningsUz: string[];
  expectedDisplay: string;
}

function expandUmlauts(s: string): string {
  return s
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function stripArticle(s: string): string {
  return s.replace(/^(der|die|das)\s+/i, "").trim();
}

/**
 * Evaluates a German typing answer:
 * - Allows ä=ae, ö=oe, ü=ue, ß=ss with a warning ("to‘g‘ri yozilishi: ä")
 * - Case-insensitive, except flags lowercase nouns ("Otlar bosh harf bilan yoziladi")
 * - Accepts article-less noun answers with partial credit (0.75)
 */
export function evaluateGermanTyping(
  userInput: string,
  expectedLemma: string,
  options?: {
    article?: "der" | "die" | "das" | null;
    isNoun?: boolean;
  },
): TypingCheckResult {
  const raw = userInput.trim().replace(/\s+/g, " ");
  const article = options?.article ?? null;
  const isNoun = Boolean(options?.isNoun || article);
  const expectedDisplay = article ? `${article} ${expectedLemma}` : expectedLemma;

  if (!raw) {
    return { accepted: false, credit: 0, warningsUz: [], expectedDisplay };
  }

  const stripTrailingPunct = (s: string) => s.replace(/[?!.,;:]+$/g, "").trim();
  const normalizedExpected = stripTrailingPunct(expectedLemma);
  const normalizedExpectedDisplay = article
    ? `${article} ${normalizedExpected}`
    : normalizedExpected;

  const warningsUz: string[] = [];
  const rawClean = stripTrailingPunct(raw);
  const rawWithoutArticle = stripTrailingPunct(stripArticle(raw));
  const userHasArticle = /^(der|die|das)\s+/i.test(rawClean);
  const expectedFullLower = normalizedExpectedDisplay.toLowerCase();
  const expectedLemmaLower = normalizedExpected.toLowerCase();

  // Check exact match (with or without article)
  const rawLower = rawClean.toLowerCase();
  const rawNoArtLower = rawWithoutArticle.toLowerCase();

  const exactFull = rawLower === expectedFullLower;
  const exactLemmaOnly = Boolean(article) && !userHasArticle && rawNoArtLower === expectedLemmaLower;

  const umlautFull = !exactFull && expandUmlauts(rawLower) === expandUmlauts(expectedFullLower);
  const umlautLemmaOnly =
    !exactLemmaOnly &&
    Boolean(article) &&
    !userHasArticle &&
    expandUmlauts(rawNoArtLower) === expandUmlauts(expectedLemmaLower);

  if (!exactFull && !exactLemmaOnly && !umlautFull && !umlautLemmaOnly) {
    return { accepted: false, credit: 0, warningsUz: [], expectedDisplay };
  }

  if (umlautFull || umlautLemmaOnly) {
    const missingChars: string[] = [];
    if (/ä/i.test(expectedLemma) && !/ä/i.test(raw)) missingChars.push("ä");
    if (/ö/i.test(expectedLemma) && !/ö/i.test(raw)) missingChars.push("ö");
    if (/ü/i.test(expectedLemma) && !/ü/i.test(raw)) missingChars.push("ü");
    if (/ß/.test(expectedLemma) && !/ß/.test(raw)) missingChars.push("ß");
    if (missingChars.length > 0) {
      warningsUz.push(`to‘g‘ri yozilishi: ${missingChars.join(", ")}`);
    }
  }

  if (isNoun) {
    const firstChar = rawWithoutArticle.charAt(0);
    if (firstChar && firstChar === firstChar.toLowerCase() && firstChar !== firstChar.toUpperCase()) {
      warningsUz.push("Nemis tilida otlar bosh harf bilan yoziladi.");
    }
  }

  if (exactLemmaOnly || umlautLemmaOnly) {
    warningsUz.push(`Artiklni ham qo‘shing: ${expectedDisplay} (qisman ball).`);
    return { accepted: true, credit: 0.75, warningsUz, expectedDisplay };
  }

  return { accepted: true, credit: 1, warningsUz, expectedDisplay };
}
