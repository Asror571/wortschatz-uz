import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import a0Curriculum from "@/data/a0_curriculum.json";
import { A0_ALPHABET } from "@/lib/a0/phase6-curriculum";
import {
  A0_GRAMMAR_DRILLS,
  A0_GRAMMAR_TOPICS,
  A0_GREETING_CARDS,
  A0_MINI_DIALOGUES,
  A0_PHONETIC_COMBINATIONS,
  A0_SECTION_GRAMMAR_GUIDE,
  A0_SOUND_QUIZ_ITEMS,
} from "@/lib/a0/pedagogy-studio-data";

describe("A0 Pedagogy Studio & Expanded Curriculum", () => {
  it("keeps /ao redirect route mapped cleanly to /a0", async () => {
    const src = await readFile("app/ao/page.tsx", "utf8");
    expect(src).toContain('redirect("/a0")');
  });

  it("provides a grammar guide + quick comprehension check for all 15 sections", () => {
    for (const sec of a0Curriculum.sections) {
      const rule = A0_SECTION_GRAMMAR_GUIDE[sec.id];
      expect(rule, `Missing grammar guide for ${sec.id}`).toBeDefined();
      expect(rule.titleUz.length).toBeGreaterThan(5);
      expect(rule.ruleUz.length).toBeGreaterThan(20);
      expect(rule.checkOptions.length).toBeGreaterThanOrEqual(3);
      expect(rule.checkCorrectIdx).toBeGreaterThanOrEqual(0);
      expect(rule.checkCorrectIdx).toBeLessThan(rule.checkOptions.length);
    }
  });

  it("marks plural nouns with isPlural: true and enriches -ig phonetics", () => {
    const words = a0Curriculum.sections.flatMap((s) =>
      s.lessons.flatMap((l) => l.words),
    );
    const aepfel = words.find((w) => w.lemma === "Äpfel");
    const buecher = words.find((w) => w.lemma === "Bücher");
    const eltern = words.find((w) => w.lemma === "Eltern");
    expect((aepfel as { isPlural?: boolean })?.isPlural).toBe(true);
    expect((buecher as { isPlural?: boolean })?.isPlural).toBe(true);
    expect((eltern as { isPlural?: boolean })?.isPlural).toBe(true);

    const richtig = words.find((w) => w.lemma === "richtig");
    const zwanzig = words.find((w) => w.lemma === "zwanzig");
    expect(richtig?.pronunciationUz).toContain("-ix");
    expect(zwanzig?.pronunciationUz).toContain("-ix");
  });

  it("contains 30 alphabet letters, 14 phonetic combinations, and 16 sound quiz items", () => {
    expect(A0_ALPHABET.length).toBe(30);
    for (const item of A0_ALPHABET) {
      expect(item.ipa?.length).toBeGreaterThan(1);
      expect(item.mouthTipUz.length).toBeGreaterThan(5);
    }

    expect(A0_PHONETIC_COMBINATIONS.length).toBe(14);
    const comboIds = A0_PHONETIC_COMBINATIONS.map((c) => c.id);
    expect(comboIds).toContain("ei-ai");
    expect(comboIds).toContain("ie");
    expect(comboIds).toContain("eu-aeu");
    expect(comboIds).toContain("sp-st");
    expect(comboIds).toContain("z-tz");

    expect(A0_SOUND_QUIZ_ITEMS.length).toBe(16);
    for (const q of A0_SOUND_QUIZ_ITEMS) {
      expect(q.options).toContain(q.answer);
    }
  });

  it("contains 18+ greeting cards across all 4 categories and 6 interactive mini-dialogues", () => {
    expect(A0_GREETING_CARDS.length).toBeGreaterThanOrEqual(18);
    const categories = new Set(A0_GREETING_CARDS.map((c) => c.category));
    expect(categories).toEqual(
      new Set(["vaqt", "rasmiy", "norasmiy", "xushmuomalalik"]),
    );

    expect(A0_MINI_DIALOGUES.length).toBe(6);
    for (const dlg of A0_MINI_DIALOGUES) {
      expect(dlg.lines.length).toBeGreaterThanOrEqual(3);
      expect(dlg.quizCorrectIdx).toBeGreaterThanOrEqual(0);
      expect(dlg.quizCorrectIdx).toBeLessThan(dlg.quizOptions.length);
    }
  });

  it("covers 10 A0 grammar topics and 25 interactive drills across every topic", () => {
    expect(A0_GRAMMAR_TOPICS.length).toBe(10);
    expect(A0_GRAMMAR_DRILLS.length).toBe(25);

    const topicIds = new Set(A0_GRAMMAR_TOPICS.map((t) => t.id));
    const coveredTopics = new Set(A0_GRAMMAR_DRILLS.map((d) => d.topicId));

    for (const tid of topicIds) {
      expect(coveredTopics.has(tid), `No drills for ${tid}`).toBe(true);
    }
    for (const d of A0_GRAMMAR_DRILLS) {
      expect(topicIds.has(d.topicId)).toBe(true);
      if (d.type === "choice") {
        expect(d.options).toContain(d.correctAnswer);
      }
      if (d.type === "order") {
        expect(d.orderedTokens?.length).toBeGreaterThanOrEqual(3);
        expect(d.orderedTokens?.join(" ")).toBe(d.correctAnswer);
      }
    }
  });
});
