import { Suspense } from "react";
import { findRoadmapLessonById } from "@/lib/roadmap/curriculum";
import { LessonRunner } from "@/components/lesson-engine/lesson-runner";
import {
  LessonWorkspace,
  type LessonWorkspaceTab,
} from "@/components/lesson-engine/lesson-workspace";
import { LessonDetail } from "@/components/learning/lesson-detail";
import { Skeleton } from "@/components/lummeo/overlays";

const VALID_TABS: readonly LessonWorkspaceTab[] = [
  "grammar",
  "intro",
  "vocab",
  "homework",
  "test",
];

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; play?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const roadmapLesson = findRoadmapLessonById(id);

  if (roadmapLesson) {
    if (query.play === "1") {
      return (
        <Suspense
          fallback={
            <div className="mx-auto max-w-xl space-y-4 p-6">
              <Skeleton className="h-10 w-full rounded-[16px]" />
              <Skeleton className="h-56 w-full rounded-[24px]" />
            </div>
          }
        >
          <LessonRunner lesson={roadmapLesson} />
        </Suspense>
      );
    }

    const initialTab: LessonWorkspaceTab = VALID_TABS.includes(
      query.tab as LessonWorkspaceTab,
    )
      ? (query.tab as LessonWorkspaceTab)
      : "grammar";

    return <LessonWorkspace lesson={roadmapLesson} initialTab={initialTab} />;
  }

  return <LessonDetail id={id} />;
}
