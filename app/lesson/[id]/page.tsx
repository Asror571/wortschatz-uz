import { Suspense } from "react";
import { findRoadmapLessonById } from "@/lib/roadmap/curriculum";
import { LessonRunner } from "@/components/lesson-engine/lesson-runner";
import { LessonDetail } from "@/components/learning/lesson-detail";
import { Skeleton } from "@/components/lummeo/overlays";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const roadmapLesson = findRoadmapLessonById(id);

  if (roadmapLesson) {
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

  return <LessonDetail id={id} />;
}
