import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  ALL_MOCK_OBJECTIVE_QUESTIONS,
  analyzeMockWeakTopics,
  getEssayTopicForLevel,
  getMockQuestionsForLevel,
  getMockSpeakingTask,
  MOCK_OBJECTIVE_QUESTIONS,
  MOCK_PACK_LIST,
  MOCK_SPEAKING_TASKS,
  type MockExamLevel,
} from "@/lib/tests/mock-exam-bank";
import { GET as getReadinessReportSvg } from "@/app/api/tests/certificate/route";

describe("Step 7 — Mock Exam Bank, Weak-Topic Diagnostics & Readiness Report", () => {
  it("expands Uzbek-tailored scenario packs (ausbildung_ish, hayot_viza, all) while preserving core defaults", () => {
    expect(ALL_MOCK_OBJECTIVE_QUESTIONS.length).toBe(96);
    expect(MOCK_PACK_LIST).toHaveLength(4);

    const levels: MockExamLevel[] = ["A1", "A2", "B1", "B2"];
    for (const lv of levels) {
      expect(
        getMockQuestionsForLevel(lv, ["hoeren"], "ausbildung_ish"),
      ).toHaveLength(3);
      expect(
        getMockQuestionsForLevel(lv, ["lesen"], "ausbildung_ish"),
      ).toHaveLength(3);
      expect(
        getMockQuestionsForLevel(lv, ["hoeren"], "hayot_viza"),
      ).toHaveLength(3);
      expect(
        getMockQuestionsForLevel(lv, ["lesen"], "hayot_viza"),
      ).toHaveLength(3);
      expect(
        getMockQuestionsForLevel(lv, ["hoeren", "lesen"], "all"),
      ).toHaveLength(24);

      expect(getEssayTopicForLevel(lv, "ausbildung_ish").level).toBe(lv);
      expect(getEssayTopicForLevel(lv, "hayot_viza").level).toBe(lv);
      expect(
        getMockSpeakingTask(lv, "ausbildung_ish").targetDe.length,
      ).toBeGreaterThan(20);
      expect(
        getMockSpeakingTask(lv, "hayot_viza").targetDe.length,
      ).toBeGreaterThan(20);
    }

    const combinedIndices = new Set(
      ALL_MOCK_OBJECTIVE_QUESTIONS.map((q) => q.correctIndex),
    );
    expect(combinedIndices.size).toBe(4);
  });

  it("provides 6 Hören + 6 Lesen original questions, Schreiben, and Sprechen for every level A1–B2", () => {
    const levels: MockExamLevel[] = ["A1", "A2", "B1", "B2"];
    for (const lv of levels) {
      const hoeren = getMockQuestionsForLevel(lv, ["hoeren"]);
      const lesen = getMockQuestionsForLevel(lv, ["lesen"]);
      expect(hoeren).toHaveLength(6);
      expect(lesen).toHaveLength(6);

      const essay = getEssayTopicForLevel(lv);
      expect(essay.level).toBe(lv);
      expect(MOCK_SPEAKING_TASKS[lv].targetDe.length).toBeGreaterThan(15);
    }

    const usedIndices = new Set(
      MOCK_OBJECTIVE_QUESTIONS.map((q) => q.correctIndex),
    );
    expect(usedIndices.size).toBe(4);
  });

  it("identifies weak topics (<70%) and provides actionable Uzbek review links", () => {
    const a1Qs = getMockQuestionsForLevel("A1", ["hoeren", "lesen"]);
    // Answer only xarid_kundalik questions right, miss vaqt_transport & sogliq_uchrashuv
    const answers: Record<string, number> = {};
    for (const q of a1Qs) {
      if (q.topicId === "xarid_kundalik") {
        answers[q.id] = q.correctIndex;
      } else {
        answers[q.id] = (q.correctIndex + 1) % q.options.length;
      }
    }

    const summary = analyzeMockWeakTopics({
      questions: a1Qs,
      answers,
      activeSkills: ["hoeren", "lesen", "schreiben", "sprechen"],
      schreibenScore: 55,
      sprechenScore: 88,
    });

    const weakIds = summary.weakTopics.map((t) => t.topicId);
    const strongIds = summary.strongTopics.map((t) => t.topicId);

    expect(weakIds).toContain("vaqt_transport");
    expect(weakIds).toContain("yozma_ifoda");
    expect(strongIds).toContain("xarid_kundalik");
    expect(strongIds).toContain("ogzaki_talaffuz");

    for (const wt of summary.weakTopics) {
      expect(wt.reviewHref.startsWith("/")).toBe(true);
      expect(wt.adviceUz.length).toBeGreaterThan(10);
    }
  });

  it("renders shareable SVG 'Lummeo tayyorgarlik hisoboti' with explicit non-official disclaimer and 4-skill breakdown", async () => {
    const req = new NextRequest(
      "https://wortschatz-uz.vercel.app/api/tests/certificate?name=Sardor&level=B1&score=78&code=LM-TEST-2026&date=2026-12-06&h=67&l=100&w=72&s=74",
    );
    const res = await getReadinessReportSvg(req);
    expect(res.status).toBe(200);
    const svg = await res.text();

    expect(svg).toContain("Lummeo tayyorgarlik hisoboti");
    expect(svg).toContain("B1 (taxminiy daraja)");
    expect(svg).toContain("rasmiy Goethe/ÖSD/telc imtihoni emas");
    expect(svg).toContain("Hören");
    expect(svg).toContain("67%");
    expect(svg).toContain("Lesen");
    expect(svg).toContain("100%");
    expect(svg).toContain("Schreiben");
    expect(svg).toContain("Sprechen");
  });

  it("unifies all mocks into a standalone MOCK hub (/mock) in navigation and dashboard", () => {
    const mockPageSrc = readFileSync(
      new URL("../app/mock/page.tsx", import.meta.url),
      "utf8",
    );
    expect(mockPageSrc).toContain("UnifiedMockHub");

    const shellSrc = readFileSync(
      new URL("../components/learning/shell.tsx", import.meta.url),
      "utf8",
    );
    expect(shellSrc).toContain('{ href: "/mock", label: "MOCK"');
    expect(shellSrc).toContain('{ href: "/mock", uzLabel: "MOCK"');
    expect(shellSrc).toContain("aria-label={`Profil: ${userName}`}");

    const homeSrc = readFileSync(
      new URL("../components/home/clean-home.tsx", import.meta.url),
      "utf8",
    );
    expect(homeSrc).toContain('href: "/mock"');
  });

  it("provides IELTStation-style German Mock Station catalogs, PRACTICE/EXAM modes, and target metrics", async () => {
    const store = await import("../lib/tests/mock-station-store");
    const readingSets = store.buildObjectiveStationSets("lesen");
    const listeningSets = store.buildObjectiveStationSets("hoeren");
    const writingCards = store.buildWritingStationCards();
    const speakingCards = store.buildSpeakingStationCards();

    // 4 levels × (full + core + ausbildung_ish + hayot_viza) = 16 sets per skill
    expect(readingSets).toHaveLength(16);
    expect(listeningSets).toHaveLength(16);
    expect(writingCards.length).toBeGreaterThanOrEqual(12);
    expect(speakingCards.length).toBeGreaterThanOrEqual(12);

    const metrics = store.computeStationMetrics([
      {
        id: "1",
        setId: "b1-lesen-core",
        titleUz: "B1 Lesen",
        skill: "lesen",
        level: "B1",
        mode: "EXAM",
        scorePct: 80,
        correctCount: 8,
        totalCount: 10,
        completedAt: "2026-12-07T00:00:00Z",
      },
      {
        id: "2",
        setId: "b1-hoeren-core",
        titleUz: "B1 Hören",
        skill: "hoeren",
        level: "B1",
        mode: "PRACTICE",
        scorePct: 60,
        correctCount: 6,
        totalCount: 10,
        completedAt: "2026-12-07T00:00:00Z",
      },
    ]);
    expect(metrics.overallReadiness).toBe(70);
    expect(metrics.weakestSkill).toBe("hoeren");
    expect(metrics.skillLatest.lesen).toBe(80);
    expect(metrics.skillLatest.hoeren).toBe(60);

    const runnerSrc = readFileSync(
      new URL("../components/tests/mock-station-runner.tsx", import.meta.url),
      "utf8",
    );
    expect(runnerSrc).toContain("Auto-saved");
    expect(runnerSrc).toContain("PRACTICE");
    expect(runnerSrc).toContain("EXAM");
  });

  it("aligns all MOCK pages with the Lummeo BrandMark, dark-mode safe tokens, and SVG icons (no raw UI emojis)", () => {
    const mockUiFiles = [
      "../components/tests/unified-mock-hub.tsx",
      "../components/tests/mock-station-runner.tsx",
      "../components/tests/level-tests-hub.tsx",
      "../components/tests/cefr-hub.tsx",
      "../components/tests/cefr-runner.tsx",
      "../components/tests/placement-client.tsx",
      "../app/tests/verify/[code]/page.tsx",
    ];

    const forbiddenEmojis = [
      "🧭",
      "📖",
      "🎧",
      "✍️",
      "🎙️",
      "🌱",
      "🎯",
      "🏆",
      "🗺️",
      "✅",
      "📤",
      "⏹",
      "🔁",
    ];

    for (const relPath of mockUiFiles) {
      const src = readFileSync(new URL(relPath, import.meta.url), "utf8");
      expect(src, `${relPath} should render BrandMark`).toContain("<BrandMark");
      expect(src, `${relPath} should not use light-only #F3F2FF`).not.toContain(
        "#F3F2FF",
      );
      expect(src, `${relPath} should not use light-only #17153B`).not.toContain(
        "#17153B",
      );
      for (const emoji of forbiddenEmojis) {
        expect(
          src,
          `${relPath} should replace emoji ${emoji} with SVG icon`,
        ).not.toContain(emoji);
      }
    }
  });
});
