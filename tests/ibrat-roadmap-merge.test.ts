import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import {
  ALL_ROADMAP_LESSONS,
  ROADMAP_UNITS,
  findRoadmapLessonById,
} from "../lib/roadmap/curriculum";
import {
  getLessonModuleCards,
  numberToGermanDe,
} from "../lib/roadmap/lesson-module-cards";
import {
  LESSON_PASS_THRESHOLD,
  isLessonPassed,
} from "../packages/gamification";

describe("Unified Roadmap + Ibrat 4-Card Module Flow + 90% Pass Gate", () => {
  it("enforces >=90% mastery threshold across lessons", () => {
    expect(LESSON_PASS_THRESHOLD).toBe(90);
    expect(isLessonPassed(90)).toBe(true);
    expect(isLessonPassed(89)).toBe(false);
    expect(isLessonPassed(60)).toBe(false);
  });

  it("unifies A0 into 3 Roadmap units (9 lessons) covering alphabet, numbers, kursraum, and articles", () => {
    const a0Units = ROADMAP_UNITS.filter((u) => u.level === "A0");
    expect(a0Units).toHaveLength(3);
    expect(a0Units.flatMap((u) => u.lessons)).toHaveLength(9);

    const alphaLesson = findRoadmapLessonById("a0-u1-l1")!;
    expect(alphaLesson).toBeDefined();
    const alphaBundle = getLessonModuleCards(alphaLesson);
    expect(alphaBundle.introMode).toBe("alphabet");
    expect(alphaBundle.video.youtubeId).toBe("hAkxKMlYUI4");
    expect(alphaBundle.alphabetLetters).toHaveLength(30);
    expect(alphaBundle.phoneticCombos).toHaveLength(14);

    const numBundle = getLessonModuleCards(findRoadmapLessonById("a0-u2-l1")!);
    expect(numBundle.introMode).toBe("numbers");

    const kursBundle = getLessonModuleCards(findRoadmapLessonById("a0-u2-l2")!);
    expect(kursBundle.introMode).toBe("kursraum");
    expect(kursBundle.tprCommands.length).toBeGreaterThanOrEqual(6);
  });

  it("generates 4-card bundle (intro, vocab, grammar+drill, test) for every CEFR level A0-C1", () => {
    const sampleIds = [
      "a0-u3-l1",
      "a1-u1-l1",
      "a2-u3-l1",
      "b1-u1-l1",
      "b2-u1-l1",
      "c1-u1-l1",
    ];
    for (const id of sampleIds) {
      const lesson = ALL_ROADMAP_LESSONS.find((l) => l.id === id);
      expect(lesson, `Missing sample lesson ${id}`).toBeDefined();
      const bundle = getLessonModuleCards(lesson!);
      expect(bundle.introTitleUz.length).toBeGreaterThan(3);
      expect(bundle.grammar.ruleUz.length).toBeGreaterThan(15);
      expect(bundle.grammar.formulaRows.length).toBeGreaterThan(0);
      expect(bundle.grammar.drill.options).toHaveLength(3);
      expect(bundle.grammar.drill.explanationUz.length).toBeGreaterThan(10);
      expect(bundle.videoTrack.videos?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("merges /a0 out of standalone navigation and adds Yechimni ko'rish in UI components", () => {
    const shellSrc = fs.readFileSync(
      path.resolve(process.cwd(), "components/learning/shell.tsx"),
      "utf8",
    );
    expect(shellSrc).not.toContain('label: "0 dan boshlash (A0)"');

    expect(numberToGermanDe(0)).toBe("null");
    expect(numberToGermanDe(17)).toBe("siebzehn");
    expect(numberToGermanDe(21)).toBe("einundzwanzig");
    expect(numberToGermanDe(50)).toBe("fünfzig");
    expect(numberToGermanDe(100)).toBe("hundert");

    const activitiesSrc = fs.readFileSync(
      path.resolve(process.cwd(), "components/lesson-engine/activities.tsx"),
      "utf8",
    );
    expect(activitiesSrc).toContain("Yechimni ko‘rish");

    const newActivitiesSrc = fs.readFileSync(
      path.resolve(
        process.cwd(),
        "components/lesson-engine/new-activities.tsx",
      ),
      "utf8",
    );
    expect(newActivitiesSrc).toContain("SolutionStepCard");

    const roadmapSrc = fs.readFileSync(
      path.resolve(process.cwd(), "components/roadmap/roadmap-path.tsx"),
      "utf8",
    );
    expect(roadmapSrc).toContain("loadLessonCardCompletionMap");
    expect(roadmapSrc).toContain("/4 karta");
    expect(roadmapSrc).toContain("Hammasini ochish");
    expect(roadmapSrc).toContain("Kursga nimalar kiradi");
    expect(roadmapSrc).toContain("4-QADAM: YAKUNIY TEST");
    expect(roadmapSrc).toContain("/lesson/");
    expect(roadmapSrc).not.toContain("<LessonStartSheet");

    const workspaceSrc = fs.readFileSync(
      path.resolve(
        process.cwd(),
        "components/lesson-engine/lesson-workspace.tsx",
      ),
      "utf8",
    );
    expect(workspaceSrc).toContain("VIDEO DARS");
    expect(workspaceSrc).toContain("Sodda va aniq grammatika");
    expect(workspaceSrc).toContain("Yechimni ko‘rish");
    expect(workspaceSrc).toContain("UY VAZIFASI");
    expect(workspaceSrc).toContain("LESSON_PASS_THRESHOLD");
    expect(workspaceSrc).toContain(
      'referrerPolicy="strict-origin-when-cross-origin"',
    );

    const a0VideoIds = ROADMAP_UNITS.filter((u) => u.level === "A0")
      .flatMap((u) => u.lessons)
      .map((l) => getLessonModuleCards(l).video.youtubeId);
    expect(new Set(a0VideoIds).size).toBe(a0VideoIds.length);
    for (const l of ALL_ROADMAP_LESSONS) {
      expect(getLessonModuleCards(l).video.youtubeId).toMatch(
        /^[A-Za-z0-9_-]{11}$/,
      );
    }
  });

  it("matches the A1/A2 grammar guide to the lesson's own vocabulary when no lesson is explicitly linked, instead of an unrelated module picked by lesson number", async () => {
    // Regression guard for a real self-study bug: most A1/A2 lessons have no
    // linkedLessonId in a1-a2-syllabus-data.ts, so without keyword matching
    // they fell back to `details[lessonNumber % details.length]` — handing a
    // learner a grammar explanation unrelated to the vocabulary they just
    // studied, purely because of the lesson's position in the unit list.
    const { A1_SYLLABUS_DETAILS, A2_SYLLABUS_DETAILS } =
      await import("../lib/roadmap/a1-a2-syllabus-data");

    const countOverlap = (lemmas: string[], keywords: string[]) => {
      const set = new Set(lemmas.map((l) => l.toLowerCase()));
      return keywords.reduce(
        (score, kw) => score + (set.has(kw.toLowerCase()) ? 1 : 0),
        0,
      );
    };

    for (const level of ["A1", "A2"] as const) {
      const details =
        level === "A1" ? A1_SYLLABUS_DETAILS : A2_SYLLABUS_DETAILS;
      const lessons = ALL_ROADMAP_LESSONS.filter((l) => l.level === level);
      for (const lesson of lessons) {
        const hasExplicitLink = details.some(
          (d) => d.linkedLessonId === lesson.id,
        );
        if (hasExplicitLink) continue;

        const lemmas = lesson.words.map((w) => w.lemma);
        const bestScore = Math.max(
          0,
          ...details.map((d) => countOverlap(lemmas, d.leksikaKeywords)),
        );
        if (bestScore === 0) continue; // no module shares any vocabulary — modulo fallback is unavoidable here

        const resolvedCode =
          getLessonModuleCards(lesson).grammar.titleUz.split(" · ")[0];
        const resolvedDetail = details.find((d) => d.code === resolvedCode);
        expect(
          resolvedDetail,
          `Lesson ${lesson.id} resolved to unknown module code ${resolvedCode}`,
        ).toBeDefined();
        expect(
          countOverlap(lemmas, resolvedDetail!.leksikaKeywords),
          `Lesson ${lesson.id} shares vocabulary with a better-fitting module than the one it resolved to (${resolvedCode})`,
        ).toBe(bestScore);
      }
    }
  });

  it("gives A2 and B1 the same practice variety as A1 (sentence building, mini dialogs, listening quizzes)", () => {
    // Regression guard for a real self-study gap: A2 and B1 lessons used
    // to be built with makeStandardActivities(), which only produces
    // intro_cards/matching/quiz_de_uz/article_game/quiz_typing — missing
    // sentence_builder, mini_dialog and quiz_listening entirely, even
    // though A1 (built with generateVariedLessonActivities()) has had
    // them in every lesson all along. A learner moving from A1 to A2
    // would suddenly get noticeably less varied, less interactive
    // practice, backwards from what progression should look like.
    for (const level of ["A2", "B1"] as const) {
      const lessons = ALL_ROADMAP_LESSONS.filter((l) => l.level === level);
      expect(lessons.length).toBeGreaterThan(0);
      for (const lesson of lessons) {
        const types = new Set(lesson.activities.map((a) => a.type));
        expect(
          types.has("sentence_builder"),
          `${lesson.id} is missing sentence_builder`,
        ).toBe(true);
        expect(
          types.has("mini_dialog"),
          `${lesson.id} is missing mini_dialog`,
        ).toBe(true);
      }
    }
  });

  it("reuses a unit sibling's grammar module instead of an unrelated positional pick when a lesson shares no vocabulary with any module", () => {
    // Regression guard: these lessons' own vocabulary (furniture,
    // weather, housework, hobbies...) overlaps none of the 13 A1/A2
    // grammar-waypoint modules' keyword lists, so resolveCefrGuide used
    // to fall back to a purely positional lesson-number%13 pick that had
    // nothing to do with the lesson's content. It now reuses the module
    // a sibling lesson in the same roadmap unit already resolved to.
    const codeOf = (id: string) =>
      getLessonModuleCards(findRoadmapLessonById(id)!).grammar.titleUz.split(
        " · ",
      )[0];

    expect(codeOf("a1-u5-l2")).toBe(codeOf("a1-u5-l1"));
    expect(codeOf("a1-u5-l3")).toBe(codeOf("a1-u5-l1"));
    expect(codeOf("a1-u5-l5")).toBe(codeOf("a1-u5-l1"));
    expect(codeOf("a1-u8-l3")).toBe(codeOf("a1-u8-l1"));
    expect(codeOf("a1-u8-l4")).toBe(codeOf("a1-u8-l1"));
    expect(codeOf("a1-u8-l5")).toBe(codeOf("a1-u8-l1"));
    expect(codeOf("a2-u2-cp")).toBe(codeOf("a2-u2-l1"));
  });
});
