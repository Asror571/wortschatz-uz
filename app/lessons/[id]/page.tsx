import { LessonDetail } from "@/components/learning/lesson-detail";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <LessonDetail id={(await params).id} />;
}
