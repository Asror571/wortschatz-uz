import { describe, it, expect } from "vitest";
import { checkTyping, normalizeAnswer } from "../lib/typing/check";
const table = { lemma: "Tisch", article: "der", pos: "noun" };
describe("German typing answers", () => {
  it("requires an article on nouns", () => {
    expect(checkTyping("Tisch", table)).toMatchObject({
      correct: false,
      score: 0.5,
      issues: ["missingArticle"],
      expected: "der Tisch",
    });
  });
  it("gives lowercase nouns half credit without SRS advancement", () => {
    expect(checkTyping("der tisch", table)).toMatchObject({
      correct: false,
      score: 0.5,
      issues: ["nounCapitalization"],
    });
  });
  it("reports both missing article and lowercase noun", () =>
    expect(checkTyping("tisch", table).issues).toEqual([
      "missingArticle",
      "nounCapitalization",
    ]));
  it("detects a wrong article separately", () =>
    expect(checkTyping("die Tisch", table)).toMatchObject({
      correct: false,
      issues: ["wrongArticle"],
    }));
  it.each([
    ["Strasse", "Straße"],
    ["Broetchen", "Brötchen"],
    ["Kaese", "Käse"],
    ["Schluessel", "Schlüssel"],
  ])("accepts %s for %s only in lenient mode", (answer, lemma) => {
    const word = { lemma, article: null, pos: "noun" };
    expect(checkTyping(answer, word, "lenient")).toMatchObject({
      correct: true,
      expected: lemma,
      issues: ["spellingAlternative"],
    });
    expect(checkTyping(answer, word, "strict").correct).toBe(false);
  });
  it("still requires articles with lenient spelling alternatives", () =>
    expect(
      checkTyping("Broetchen", {
        lemma: "Brötchen",
        article: "das",
        pos: "noun",
      }).correct,
    ).toBe(false));
  it("accepts complete article and alternative spelling", () =>
    expect(
      checkTyping("das Broetchen", {
        lemma: "Brötchen",
        article: "das",
        pos: "noun",
      }),
    ).toMatchObject({ correct: true, expected: "das Brötchen" }));
  it.each([
    "  der Tisch  ",
    "der   Tisch.  ",
    "der Tisch?!",
    "der Tisch…",
    "der Tisch;",
  ])("ignores trailing spaces and punctuation: %s", (answer) =>
    expect(checkTyping(answer, table, "strict").correct).toBe(true),
  );
  it("normalizes Unicode combining marks", () =>
    expect(normalizeAnswer("Bro\u0308tchen")).toBe("Brötchen"));
  it("does not ignore internal punctuation, wrong letters or noun case", () => {
    expect(checkTyping("der T.isch", table).correct).toBe(false);
    expect(checkTyping("der TISCH", table).correct).toBe(false);
  });
  it("works for phrases without inventing an article", () =>
    expect(
      checkTyping("Wie heißt du?", {
        lemma: "Wie heißt du?",
        article: null,
        pos: "phrase",
      }).correct,
    ).toBe(true));
});
