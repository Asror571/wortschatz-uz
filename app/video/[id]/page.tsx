import { notFound } from "next/navigation";
import { HOEREN_TRACKS } from "@/lib/hoeren/tracks";
import { VideoLessonClient } from "@/components/video-lessons/video-lesson-client";

export const dynamic = "force-dynamic";

export default async function VideoLessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const track = HOEREN_TRACKS.find((t) => t.id === id);
  if (!track || !track.lines || track.lines.length === 0) {
    notFound();
  }
  return <VideoLessonClient track={track} />;
}
