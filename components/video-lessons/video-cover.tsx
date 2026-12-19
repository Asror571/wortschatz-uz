"use client";

import { useState } from "react";
import { LummeoIcon } from "@/components/lummeo";
import type { HoerenLevel } from "@/lib/hoeren/tracks";

const LEVEL_ACCENT: Record<
  HoerenLevel,
  { grad: string; pill: string; badgeText: string }
> = {
  A0: {
    grad: "from-[#0F1440] via-[#1E2466] to-[#3730A3]",
    pill: "bg-[#1E2466]/90 text-white border-white/20",
    badgeText: "Nol daraja",
  },
  A1: {
    grad: "from-[#1B1758] via-[#2B2595] to-[#4F46E5]",
    pill: "bg-[#312E81]/90 text-white border-white/20",
    badgeText: "Boshlang‘ich",
  },
  A2: {
    grad: "from-[#142052] via-[#1E3A8A] to-[#2563EB]",
    pill: "bg-[#1E3A8A]/90 text-white border-white/20",
    badgeText: "Asosiy",
  },
  B1: {
    grad: "from-[#22144C] via-[#4C1D95] to-[#7C3AED]",
    pill: "bg-[#4C1D95]/90 text-[#FDE68A] border-white/20",
    badgeText: "O‘rta",
  },
  B2: {
    grad: "from-[#1C1242] via-[#3730A3] to-[#6366F1]",
    pill: "bg-[#3730A3]/90 text-[#FDE68A] border-white/20",
    badgeText: "Mustaqil",
  },
  C1: {
    grad: "from-[#2A123E] via-[#6D28D9] to-[#9333EA]",
    pill: "bg-[#581C87]/90 text-[#FFE29A] border-white/20",
    badgeText: "Yuqori",
  },
  C2: {
    grad: "from-[#1E1638] via-[#4338CA] to-[#D97706]",
    pill: "bg-[#171449]/90 text-[#FFE29A] border-[#F59E0B]/40",
    badgeText: "Ekspert",
  },
};

function TopicCoverVector({ trackId }: { trackId: string }) {
  if (trackId.includes("cafe")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M26 36h44v18a18 18 0 0 1-18 18H44a18 18 0 0 1-18-18V36Z" />
        <path d="M70 40h10a8 8 0 0 1 0 16H70" />
        <path d="M38 24c0-4 4-6 4-10M50 24c0-4 4-6 4-10M62 24c0-4 4-6 4-10" />
      </svg>
    );
  }
  if (trackId.includes("wohnung")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 42 60 14l40 28" />
        <path d="M30 35v33h60V35" />
        <rect x="51" y="45" width="18" height="23" rx="2" />
      </svg>
    );
  }
  if (trackId.includes("bahnhof")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="30" y="14" width="60" height="44" rx="12" />
        <path d="M38 30h44M44 48h4M72 48h4M40 58l-10 12M80 58l10 12" />
      </svg>
    );
  }
  if (trackId.includes("arzt") || trackId.includes("krankenkasse")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="28" y="18" width="64" height="44" rx="10" />
        <path d="M60 28v24M48 40h24" />
      </svg>
    );
  }
  if (
    trackId.includes("ausbildung") ||
    trackId.includes("interview") ||
    trackId.includes("bewerbung") ||
    trackId.includes("arbeitskultur")
  ) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="26" y="24" width="68" height="42" rx="8" />
        <path d="M46 24v-6a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v6M26 42h68" />
      </svg>
    );
  }
  if (trackId.includes("supermarkt") || trackId.includes("kleidung")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M30 28h60l-6 36H36L30 28Z" />
        <path d="M46 28V20a14 14 0 0 1 28 0v8" />
      </svg>
    );
  }
  if (trackId.includes("reisen")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="60" cy="40" r="22" />
        <path d="M38 40h44M60 18a32 32 0 0 1 0 44M60 18a32 32 0 0 0 0 44" />
      </svg>
    );
  }
  if (trackId.includes("umwelt")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M60 62V36M60 44c0-14 14-24 28-24-2 16-12 24-28 24ZM60 48c0-12-12-20-24-20 2 14 10 20 24 20Z" />
      </svg>
    );
  }
  if (trackId.includes("familie")) {
    return (
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="size-24 opacity-25 text-[#FFE29A]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="44" cy="30" r="9" />
        <circle cx="76" cy="30" r="9" />
        <path d="M28 60c2-11 30-11 32 0M60 60c2-11 30-11 32 0" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 120 80"
      aria-hidden="true"
      className="size-24 opacity-25 text-[#FFE29A]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="60" cy="40" r="24" />
      <path d="M48 40c0-10 24-10 24 0s-24 10-24 0Z" />
      <path d="M60 16v48" />
    </svg>
  );
}

export function VideoCover({
  trackId,
  level,
  titleDe,
  durationLabel,
  youtubeId,
  videoCount = 1,
  completed = false,
}: {
  trackId: string;
  level: HoerenLevel;
  titleDe: string;
  durationLabel: string;
  youtubeId?: string;
  videoCount?: number;
  completed?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = LEVEL_ACCENT[level];
  const showThumbnail = Boolean(youtubeId) && !imgFailed;

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${accent.grad}`}
    >
      {/* Bespoke German Topic Artwork (always rendered cleanly behind/as fallback) */}
      <div className="absolute inset-0 flex items-center justify-center">
        <TopicCoverVector trackId={trackId} />
      </div>

      {/* Real Official YouTube Thumbnail */}
      {showThumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element -- public YouTube thumbnail CDN with instant SVG fallback
        <img
          src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="relative z-10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
      ) : null}

      {/* Editorial Gradient Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0D0A24]/92 via-[#0D0A24]/25 to-[#0D0A24]/35 transition-opacity duration-300 group-hover:via-[#0D0A24]/40"
      />

      {/* Top Row: Level + Video Count + Duration */}
      <div className="absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur-md ${accent.pill}`}
          >
            {level} · {accent.badgeText}
          </span>
          {videoCount > 1 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-xs backdrop-blur-xs">
              <LummeoIcon name="play" className="size-3" />
              {videoCount} video
            </span>
          ) : null}
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums backdrop-blur-md">
          <LummeoIcon name="clock" className="size-3 text-[#FFE29A]" />
          {durationLabel}
        </span>
      </div>

      {/* Center Play Pill */}
      <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
        <span className="grid size-14 place-items-center rounded-full border border-white/40 bg-white/92 text-[#4338CA] shadow-[0_12px_32px_rgba(0,0,0,0.38)] backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-white">
          <LummeoIcon name="play" className="size-6 translate-x-0.5" />
        </span>
      </div>

      {/* Bottom Watermark / Completed Badge */}
      <div className="absolute inset-x-3 bottom-2.5 z-30 flex items-end justify-between gap-2">
        <p className="line-clamp-1 text-[11px] font-bold text-white/90 drop-shadow-sm">
          {titleDe}
        </p>
        {completed ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
            <LummeoIcon name="check" className="size-3" />
            Yakunlangan
          </span>
        ) : null}
      </div>
    </div>
  );
}
