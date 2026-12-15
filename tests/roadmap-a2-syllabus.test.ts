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
import {
  A1_A2_COLOR_NOUNS,
  A1_A2_MODULE_MINI_DRILLS,
  CEFR_FEHLERANALYSE_QUIZ,
} from "../lib/roadmap/a1-a2-practice-drills";
import { selectMiniDialogForTopic } from "../lib/lesson-engine/exercise-generator";
import { getTopicEssayPrompt } from "../lib/lesson-engine/topic-packs";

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

  it("provides interactive mini-drills, color-coded nouns, and Fehleranalyse quiz for all 26 modules", () => {
    const allModules = [...A1_SYLLABUS_DETAILS, ...A2_SYLLABUS_DETAILS];
    assert.equal(allModules.length, 26);

    for (const mod of allModules) {
      const drill = A1_A2_MODULE_MINI_DRILLS[mod.code];
      assert.ok(drill, `Missing mini-drill for module ${mod.code}`);
      assert.equal(drill.options.length, 3);
      assert.ok(drill.correctIndex >= 0 && drill.correctIndex <= 2);
      assert.ok(drill.explanationUz.length > 10 && drill.audioDe.length > 3);

      const nouns = A1_A2_COLOR_NOUNS[mod.code];
      assert.ok(nouns && nouns.length === 3, `Module ${mod.code} must have 3 color-coded nouns`);
      const articles = new Set(nouns.map((n) => n.article));
      assert.equal(articles.size, 3, `Module ${mod.code} should cover der, die, and das`);
    }

    assert.equal(CEFR_FEHLERANALYSE_QUIZ.length, 10);
    assert.equal(CEFR_FEHLERANALYSE_QUIZ.filter((q) => q.level === "A1").length, 5);
    assert.equal(CEFR_FEHLERANALYSE_QUIZ.filter((q) => q.level === "A2").length, 5);
    for (const q of CEFR_FEHLERANALYSE_QUIZ) {
      assert.equal(q.options.length, 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 2);
      assert.ok(q.reasonUz.length > 10);
    }
  });

  it("wires RoadmapSyllabusDrawer cleanly without nested interactive buttons", () => {
    const roadmapPathFile = fs.readFileSync(
      path.resolve(process.cwd(), "components/roadmap/roadmap-path.tsx"),
      "utf8",
    );
    const drawerFile = fs.readFileSync(
      path.resolve(process.cwd(), "components/roadmap/roadmap-syllabus-drawer.tsx"),
      "utf8",
    );
    assert.match(roadmapPathFile, /RoadmapSyllabusDrawer/);
    assert.match(roadmapPathFile, /pb-24/);
    assert.doesNotMatch(
      roadmapPathFile,
      /<Link\b[^>]*>(?:(?!<\/Link>)[\s\S])*?<button/,
    );
    assert.doesNotMatch(
      drawerFile,
      /<Link\b[^>]*>(?:(?!<\/Link>)[\s\S])*?<button/,
    );
    assert.match(drawerFile, /GRAMMAR_MAP_A0_TO_A2/);
    assert.match(drawerFile, /LESSON_FIVE_STAGE_BLUEPRINT/);
    assert.match(drawerFile, /\/mock\?level=\$\{level\}&tab=full_mock/);
  });

  it("assigns topic-unique reading, listening, mini-dialogs, and essay prompts across A1 & A2 units", () => {
    const a1ReadingTitles = new Set<string>();
    const a1ListeningTranscripts = new Set<string>();
    for (let u = 1; u <= 10; u++) {
      const lesson = findRoadmapLessonById(`a1-u${u}-l1`);
      assert.ok(lesson, `Missing a1-u${u}-l1`);
      const reading = lesson.activities.find((a) => a.type === "reading")?.config?.reading;
      const listening = lesson.activities.find((a) => a.type === "listening")?.config?.listening;
      assert.ok(reading?.titleDe && reading.questions.length >= 1, `Missing reading in a1-u${u}-l1`);
      assert.ok(listening?.transcriptDe && listening.questions.length >= 1, `Missing listening in a1-u${u}-l1`);
      a1ReadingTitles.add(reading.titleDe);
      a1ListeningTranscripts.add(listening.transcriptDe);
    }
    assert.equal(a1ReadingTitles.size, 10, "Each A1 unit must have its own unique reading passage");
    assert.equal(a1ListeningTranscripts.size, 10, "Each A1 unit must have its own unique listening audio");

    for (const a2Id of ["a2-u2-l1", "a2-u3-l1", "a2-u6-l2"]) {
      const lesson = findRoadmapLessonById(a2Id);
      assert.ok(lesson);
      const reading = lesson.activities.find((a) => a.type === "reading")?.config?.reading;
      assert.ok(reading?.titleDe && reading.questions.length >= 1, `Missing A2 reading in ${a2Id}`);
    }

    const topics = [
      "oila",
      "uy",
      "hobbi",
      "kiyim",
      "otmish",
      "moda",
      "ekologiya",
      "bayram",
      "media",
      "talim",
      "idora",
      "kelajak",
      "uy-rozgor",
      "transport",
    ];
    for (const topic of topics) {
      const dlg = selectMiniDialogForTopic(topic);
      assert.notEqual(dlg.id, "dlg-intro", `Topic ${topic} should not fall back to generic intro dialog`);
      assert.ok(dlg.options.length >= 3);
      const essay = getTopicEssayPrompt(topic);
      assert.ok(essay.de.length > 15 && essay.uz.length > 15);
    }
  });
});
