import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HOEREN_TRACKS } from "@/lib/hoeren/tracks";
import { VideoLessonClient } from "@/components/video-lessons/video-lesson-client";
import { serializeJsonLd } from "@/lib/security/request";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const track = HOEREN_TRACKS.find((t) => t.id === id);
  if (!track) {
    return { title: "Video dars topilmadi — Lummeo" };
  }
  const coverVideo = track.videos?.[0];
  return {
    title: `${track.title_uz} (${track.level}) — Video darslar | Lummeo`,
    description: `${track.subtitle_uz}. Subtitr, kalit so‘zlar, ovozli gapirish mashqi va test.`,
    openGraph: coverVideo
      ? {
          title: `${track.title_uz} (${track.level}) — Lummeo`,
          description: track.subtitle_uz,
          images: [
            {
              url: `https://img.youtube.com/vi/${coverVideo.youtubeId}/hqdefault.jpg`,
            },
          ],
        }
      : undefined,
  };
}

export default async function VideoLessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const videoTracks = HOEREN_TRACKS.filter(
    (t) => t.lines && t.lines.length > 0,
  );
  const trackIdx = videoTracks.findIndex((t) => t.id === id);
  const track = trackIdx >= 0 ? videoTracks[trackIdx] : undefined;
  if (!track || !track.lines || track.lines.length === 0) {
    notFound();
  }

  const nextCandidate =
    trackIdx >= 0 && trackIdx + 1 < videoTracks.length
      ? videoTracks[trackIdx + 1]
      : null;
  const nextTrack = nextCandidate
    ? {
        id: nextCandidate.id,
        level: nextCandidate.level,
        title_uz: nextCandidate.title_uz,
      }
    : null;

  const levelTracks = videoTracks
    .filter((t) => t.level === track.level && t.id !== track.id)
    .map((t) => ({
      id: t.id,
      level: t.level,
      title_uz: t.title_uz,
      subtitle_uz: t.subtitle_uz,
      duration_label: t.duration_label,
      youtubeId: t.videos?.[0]?.youtubeId,
      videoCount: t.videos?.length ?? 0,
      totalLines: t.lines?.length ?? 0,
    }));

  const videos = track.videos ?? [];
  const jsonLdList = videos.map((video) =>
    video.videoUrl
      ? {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: video.title_de,
          description: track.subtitle_uz,
          thumbnailUrl: video.posterUrl
            ? `https://lummeo.vercel.app${video.posterUrl}`
            : undefined,
          contentUrl: `https://lummeo.vercel.app${video.videoUrl}`,
        }
      : {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: video.title_de,
          description: track.subtitle_uz,
          thumbnailUrl: `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
          contentUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
        },
  );

  return (
    <>
      {jsonLdList.map((jsonLd, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      ))}
      <VideoLessonClient
        track={track}
        nextTrack={nextTrack}
        levelTracks={levelTracks}
      />
    </>
  );
}
