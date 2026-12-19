import { ALL_ROADMAP_LESSONS } from "@/lib/roadmap/curriculum";
import type { LessonProgressRecord } from "@/lib/roadmap/progress-store";
import { isLessonPassed } from "@/packages/gamification";

export interface GoalRecommendation {
  badge: string;
  title: string;
  sub: string;
  href: string;
  /** The specific lesson this recommendation points to, if any — used to
   * detect whether that lesson is still locked for a brand-new learner so
   * we can fall back to the roadmap instead of a dead-end locked page. */
  lessonId?: string;
  icon: "shield" | "graduation" | "user" | "target" | "book";
}

export const GOAL_RECOMMENDATIONS: Record<string, GoalRecommendation> = {
  family: {
    badge: "OILAVIY KO‘CHISH UCHUN",
    title: "Oila va hujjatlar darsi",
    sub: "Familienzusammenführung uchun zarur so‘z va iboralar",
    href: "/lesson/b1-u6-l1",
    lessonId: "b1-u6-l1",
    icon: "user",
  },
  work: {
    badge: "ISH VA KARYERA UCHUN",
    title: "Ish joyi va kasblar darsi",
    sub: "Ishga joylashish uchun zarur bo‘ladigan amaliy lug‘at",
    href: "/lesson/a2-u1-l1",
    lessonId: "a2-u1-l1",
    icon: "shield",
  },
  study: {
    badge: "O‘QISH UCHUN",
    title: "Maktab va universitet darsi",
    sub: "Germaniyada o‘qish uchun kerak bo‘ladigan lug‘at",
    href: "/lesson/a2-u5-l2",
    lessonId: "a2-u5-l2",
    icon: "graduation",
  },
  move: {
    badge: "GERMANIYAGA KO‘CHISH UCHUN",
    title: "Hayot va viza bo‘yicha sinov",
    sub: "Kundalik hayot va rasmiy ishlar uchun mock test",
    href: "/tests?level=B1&pack=hayot_viza",
    icon: "target",
  },
  cert: {
    badge: "SERTIFIKATGA TAYYORGARLIK",
    title: "Goethe/telc mock imtihon",
    sub: "To‘liq 4 ko‘nikma bo‘yicha sinov topshiring",
    href: "/tests",
    icon: "book",
  },
};

/**
 * A goal-based recommendation may point at a specific roadmap lesson that
 * sits deep inside a CEFR level — lessons there are locked until every
 * earlier lesson of that level is passed (see the lock rule in
 * components/lesson-engine/lesson-workspace.tsx). A brand-new learner who
 * taps the recommendation right after onboarding would otherwise land on a
 * dead-end "locked" page. This resolves the recommendation's real,
 * reachable href: the lesson itself if it's unlocked, or that lesson's
 * roadmap level otherwise.
 */
export function resolveGoalRecommendationHref(
  rec: GoalRecommendation,
  progress: Record<string, LessonProgressRecord>,
): string {
  if (!rec.lessonId) return rec.href;

  const targetLesson = ALL_ROADMAP_LESSONS.find((l) => l.id === rec.lessonId);
  if (!targetLesson) return rec.href;

  const levelLessons = ALL_ROADMAP_LESSONS.filter(
    (l) => l.level === targetLesson.level,
  );
  const idx = levelLessons.findIndex((l) => l.id === rec.lessonId);
  const prevLesson = idx > 0 ? levelLessons[idx - 1] : null;
  const prevPassed =
    !prevLesson || isLessonPassed(progress[prevLesson.id]?.bestScore ?? 0);
  const passed = isLessonPassed(progress[rec.lessonId]?.bestScore ?? 0);
  const locked = idx > 0 && !passed && !prevPassed;

  return locked ? `/roadmap?level=${targetLesson.level}` : rec.href;
}
