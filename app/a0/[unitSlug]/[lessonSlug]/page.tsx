import { A0LessonPlayer } from "@/components/a0/lesson-player";

export default async function A0LessonPage({
  params,
}: {
  params: Promise<{ unitSlug: string; lessonSlug: string }>;
}) {
  const { unitSlug, lessonSlug } = await params;
  return <A0LessonPlayer unitSlug={unitSlug} lessonSlug={lessonSlug} />;
}
