import { LessonDetail } from "@/components/learning/lesson-detail";

export default async function VocabularyTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <LessonDetail id={(await params).slug} />;
}
