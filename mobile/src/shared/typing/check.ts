export type TypingMode = "lenient" | "strict";
export type AnswerIssue =
  | "missingArticle"
  | "wrongArticle"
  | "nounCapitalization"
  | "spellingAlternative";
export type AnswerResult = {
  correct: boolean;
  score: 0 | 0.5 | 1;
  issues: AnswerIssue[];
  expected: string;
};
export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .replace(/\p{P}+$/gu, "")
    .trim();
}
function alternatives(value: string): string {
  return value
    .replace(/ä/gu, "ae")
    .replace(/ö/gu, "oe")
    .replace(/ü/gu, "ue")
    .replace(/Ä/gu, "Ae")
    .replace(/Ö/gu, "Oe")
    .replace(/Ü/gu, "Ue")
    .replace(/ß/gu, "ss");
}
export function answerKey(value: string, mode: TypingMode = "lenient"): string {
  const normalized = normalizeAnswer(value);
  return mode === "lenient" ? alternatives(normalized) : normalized;
}
function same(a: string, b: string, mode: TypingMode): boolean {
  return a === b || (mode === "lenient" && alternatives(a) === alternatives(b));
}
export function checkTyping(
  input: string,
  word: { lemma: string; article: string | null; pos: string },
  mode: TypingMode = "lenient",
): AnswerResult {
  const expected = word.article ? `${word.article} ${word.lemma}` : word.lemma;
  const clean = normalizeAnswer(input),
    target = normalizeAnswer(expected);
  if (same(clean, target, mode))
    return {
      correct: true,
      score: 1,
      issues: clean === target ? [] : ["spellingAlternative"],
      expected,
    };
  if (word.pos === "noun") {
    const parts = clean.split(" "),
      hasArticle = ["der", "die", "das"].includes(parts[0].toLowerCase());
    const body = hasArticle ? parts.slice(1).join(" ") : clean;
    const equalBody = same(
      body.toLocaleLowerCase("de-DE"),
      normalizeAnswer(word.lemma).toLocaleLowerCase("de-DE"),
      mode,
    );
    if (equalBody) {
      const issues: AnswerIssue[] = [];
      if (word.article && !hasArticle) issues.push("missingArticle");
      else if (word.article && parts[0] !== word.article)
        issues.push("wrongArticle");
      if (body.charAt(0) !== body.charAt(0).toLocaleUpperCase("de-DE"))
        issues.push("nounCapitalization");
      // Half credit is feedback only: incomplete answers do not advance SRS.
      if (issues.length)
        return { correct: false, score: 0.5, issues, expected };
    }
  }
  return { correct: false, score: 0, issues: [], expected };
}
