import { describe, expect, it } from "vitest";
import { ALL_ROADMAP_LESSONS } from "@/lib/roadmap/curriculum";
import type { LessonProgressRecord } from "@/lib/roadmap/progress-store";
import {
  GOAL_RECOMMENDATIONS,
  resolveGoalRecommendationHref,
} from "@/lib/roadmap/goal-recommendations";

function passedRecord(lessonId: string): LessonProgressRecord {
  return {
    lessonId,
    bestScore: 100,
    stars: 3,
    attempts: 1,
    completedAt: new Date().toISOString(),
  };
}

describe("Goal-based home recommendation — never sends a brand-new learner to a locked dead end", () => {
  it("falls back to the roadmap level when the recommended lesson is locked for a fresh account", () => {
    for (const rec of Object.values(GOAL_RECOMMENDATIONS)) {
      if (!rec.lessonId) continue;
      const href = resolveGoalRecommendationHref(rec, {});
      const lesson = ALL_ROADMAP_LESSONS.find((l) => l.id === rec.lessonId)!;
      const levelLessons = ALL_ROADMAP_LESSONS.filter(
        (l) => l.level === lesson.level,
      );
      const isFirstOfLevel = levelLessons[0]?.id === rec.lessonId;
      if (isFirstOfLevel) {
        expect(href).toBe(rec.href);
      } else {
        expect(href).toBe(`/roadmap?level=${lesson.level}`);
      }
    }
  });

  it("links straight to the lesson once the learner has actually reached it", () => {
    const rec = GOAL_RECOMMENDATIONS.family;
    const lesson = ALL_ROADMAP_LESSONS.find((l) => l.id === rec.lessonId)!;
    const levelLessons = ALL_ROADMAP_LESSONS.filter(
      (l) => l.level === lesson.level,
    );
    const idx = levelLessons.findIndex((l) => l.id === rec.lessonId);
    const progress: Record<string, LessonProgressRecord> = {};
    for (let i = 0; i < idx; i++) {
      progress[levelLessons[i].id] = passedRecord(levelLessons[i].id);
    }
    expect(resolveGoalRecommendationHref(rec, progress)).toBe(rec.href);
  });

  it("every lessonId in GOAL_RECOMMENDATIONS points at a real roadmap lesson", () => {
    for (const rec of Object.values(GOAL_RECOMMENDATIONS)) {
      if (!rec.lessonId) continue;
      expect(
        ALL_ROADMAP_LESSONS.some((l) => l.id === rec.lessonId),
        `${rec.lessonId} is not a real lesson id`,
      ).toBe(true);
    }
  });
});
