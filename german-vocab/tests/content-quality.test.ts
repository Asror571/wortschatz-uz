import { it, expect } from "vitest";
import { contentIssues, type ContentWord } from "../lib/content/quality";
import { actionSchema } from "../lib/admin/schema";
const word: ContentWord = {
  lemma: "fixture",
  article: "der",
  pos: "noun",
  plural: "fixture plural",
  sg_only: false,
  pl_only: false,
  translation_uz: "fixture",
  example_de: null,
  example_uz: null,
  audio_word_url: null,
  source: "TEST ONLY",
  source_license: null,
  license_status: "internal_only",
  qc_flags: [],
  duplicate_of: null,
  image_url: null,
  visual_note_uz: null,
};
it("content review and public release have separate gates without inventing values", () => {
  expect(contentIssues(word)).toEqual([]);
  expect(contentIssues(word, true)).toEqual([
    "example",
    "audio",
    "visual",
    "license",
  ]);
  expect(word.example_de).toBeNull();
});
it("noun metadata, Cyrillic, duplicates and QC flags block approval", () => {
  expect(
    contentIssues({
      ...word,
      plural: null,
      article: null,
      translation_uz: "кирилл",
      qc_flags: ["source_split"],
      duplicate_of: "fixture",
    }),
  ).toEqual(["cyrillic", "article", "plural", "flags", "duplicate"]);
  expect(contentIssues({ ...word, plural: null, sg_only: true })).toEqual([]);
});
it("paired examples, reviewable visual and license evidence are mandatory for public content", () => {
  const complete = {
    ...word,
    license_status: "cleared",
    source_license: "fixture evidence",
    example_de: "fixture DE",
    example_uz: "fixture UZ",
    visual_note_uz: "fixture concept",
    audio_word_url: "fixture.mp3",
  };
  expect(contentIssues(complete, true)).toEqual([]);
  expect(contentIssues({ ...complete, example_uz: "кирилл" }, true)).toContain(
    "exampleCyrillic",
  );
  expect(contentIssues({ ...complete, source_license: " " }, true)).toContain(
    "license",
  );
});
it("action schema rejects role/source injection, empty proposals and arbitrary image URLs", () => {
  const base = {
    id: "00000000-0000-4000-8000-000000000010",
    revision: 0,
    reason: "fixture reason",
  };
  for (const data of [
    { source: "tampered" },
    { role: "admin" },
    { image_url: "https://external.invalid/image.png" },
  ])
    expect(
      actionSchema.safeParse({ ...base, action: "edit", data }).success,
    ).toBe(false);
  expect(
    actionSchema.safeParse({
      ...base,
      action: "proposal",
      data: {
        translation_uz_proposal: null,
        example_de_proposal: null,
        example_uz_proposal: null,
        pron_tip_uz_proposal: null,
      },
    }).success,
  ).toBe(false);
});
it("only explicit reviewed local image paths override the legacy visual map", async () => {
  const { visualFor } = await import("../lib/learning/visuals");
  expect(
    visualFor({
      lemma: "fixture",
      article: null,
      pos: "other",
      image_url: "/vocabulary/book.png",
    }),
  ).toBe("/vocabulary/book.png");
  expect(
    visualFor({
      lemma: "fixture",
      article: null,
      pos: "other",
      image_url: "https://external.invalid/image.png",
    }),
  ).toBeNull();
});
