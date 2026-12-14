import { notFound } from "next/navigation";
import { HOEREN_TRACKS } from "@/lib/hoeren/tracks";
import { VideoLessonClient } from "@/components/video-lessons/video-lesson-client";
import { serializeJsonLd } from "@/lib/security/request";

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

  const videos = track.videos ?? [];
  const jsonLdList = videos.map((video) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title_de,
    description: track.subtitle_uz,
    thumbnailUrl: `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
    contentUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
  }));

  return (
    <>
      {jsonLdList.map((jsonLd, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      ))}
      <VideoLessonClient track={track} />
    </>
  );
}
