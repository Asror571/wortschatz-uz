import { describe, it } from "vitest";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  ALL_ROADMAP_LESSONS,
  ROADMAP_UNITS,
  findRoadmapLessonById,
} from "../lib/roadmap/curriculum";
import {
  A1_SYLLABUS_DETAILS,
  A2_SYLLABUS_DETAILS,
  CEFR_FEHLERANALYSE_ITEMS,
} from "../lib/roadmap/a1-a2-syllabus-data";

describe("A1 & A2 Roadmap Syllabus Alignment", () => {
  it("keeps A1 at 10 units and expands A2 roadmap to 6 units and 18 lessons covering A2.1–A2.12", () => {
    const a1Units = ROADMAP_UNITS.filter((unit) => unit.level === "A1");
    assert.equal(a1Units.length, 10);

    const a2Units = ROADMAP_UNITS.filter((unit) => unit.level === "A2");
    assert.equal(a2Units.length, 6);

    const a2Lessons = a2Units.flatMap((unit) => unit.lessons);
    assert.equal(a2Lessons.length, 18);

    for (const unit of a2Units) {
      assert.equal(unit.lessons.length, 3, `Unit ${unit.id} must have 3 lessons`);
      for (const lesson of unit.lessons) {
        assert.ok(lesson.words.length >= 6, `Lesson ${lesson.id} must have at least 6 words`);
        for (const word of lesson.words) {
          assert.ok(
            word.lemma && word.translationUz && word.exampleDe && word.exampleUz,
            `Word missing fields in ${lesson.id}`,
          );
          assert.ok(
            typeof word.gapSentenceDe === "string" && word.gapSentenceDe.includes("___"),
            `Word ${word.id} gapSentenceDe must include ___`,
          );
        }
        assert.ok(lesson.activities.length >= 4, `Lesson ${lesson.id} must have generated activities`);
        const readingActivity = lesson.activities.find((act) => act.type === "reading");
        const listeningActivity = lesson.activities.find((act) => act.type === "listening");
        if (readingActivity) {
          assert.ok(
            readingActivity.config?.reading?.textDe &&
              readingActivity.config.reading.questions.length >= 1,
            `Lesson ${lesson.id} reading block must be valid`,
          );
        }
        if (listeningActivity) {
          assert.ok(
            listeningActivity.config?.listening?.transcriptDe &&
              listeningActivity.config.listening.questions.length >= 1,
            `Lesson ${lesson.id} listening block must be valid`,
          );
        }
      }
    }

    assert.ok(
      findRoadmapLessonById("a2-u4-l2")?.activities.some(
        (act) => act.type === "reading" && (act.config?.reading?.questions.length ?? 0) >= 2,
      ),
    );
    assert.ok(
      findRoadmapLessonById("a2-u5-l1")?.activities.some(
        (act) => act.type === "reading" && (act.config?.reading?.questions.length ?? 0) >= 2,
      ),
    );
    assert.ok(
      findRoadmapLessonById("a2-u6-l1")?.activities.some(
        (act) => act.type === "listening" && (act.config?.listening?.questions.length ?? 0) >= 2,
      ),
    );
  });

  it("provides full A1 (13) and A2 (13) syllabus modules with valid linkedLessonIds", () => {
    assert.equal(A1_SYLLABUS_DETAILS.length, 13);
    assert.equal(A2_SYLLABUS_DETAILS.length, 13);
    assert.equal(CEFR_FEHLERANALYSE_ITEMS.length, 8);
    assert.equal(
      CEFR_FEHLERANALYSE_ITEMS.filter((item) => item.level === "A1").length,
      4,
    );
    assert.equal(
      CEFR_FEHLERANALYSE_ITEMS.filter((item) => item.level === "A2").length,
      4,
    );

    const allModules = [...A1_SYLLABUS_DETAILS, ...A2_SYLLABUS_DETAILS];
    for (const mod of allModules) {
      const lesson = findRoadmapLessonById(mod.linkedLessonId);
      assert.ok(
        lesson,
        `Syllabus module ${mod.code} linkedLessonId "${mod.linkedLessonId}" must exist in ALL_ROADMAP_LESSONS`,
      );
      assert.ok(mod.titleDe.length > 0 && mod.titleUz.length > 0);
      assert.ok(mod.grammatikaUz.length > 0 && mod.nutqVazifalariUz.length > 0);
      assert.ok(mod.leksikaKeywords.length >= 3);
      assert.ok(mod.canDoChecksUz.length >= 2);
    }

    assert.ok(ALL_ROADMAP_LESSONS.some((l) => l.id === "a2-u6-cp"));
  });

  it("wires RoadmapSyllabusDrawer into RoadmapPath without nested interactive buttons", () => {
    const roadmapPathFile = fs.readFileSync(
      path.resolve(process.cwd(), "components/roadmap/roadmap-path.tsx"),
      "utf8",
    );
    assert.match(roadmapPathFile, /RoadmapSyllabusDrawer/);
    assert.doesNotMatch(roadmapPathFile, /<Link[^>]*>[\s\S]*?<button/);
  });
});
