import {
  ALL_ROADMAP_LESSONS,
  type CefrLevelCode,
} from "@/lib/roadmap/curriculum";

/**
 * The first lesson of a level is never locked (lesson-workspace.tsx only
 * locks lessons after the first within the same level), so this is always
 * a safe landing spot for a learner who just picked that level.
 */
export function firstLessonIdForLevel(level: CefrLevelCode): string | null {
  return ALL_ROADMAP_LESSONS.find((l) => l.level === level)?.id ?? null;
}
