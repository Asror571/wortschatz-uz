"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  Badge,
  Chip,
  EmptyState,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  ProgressRing,
  SearchField,
} from "@/components/lummeo";
import { HOEREN_LEVELS, HOEREN_TRACKS } from "@/lib/hoeren/tracks";
import {
  computeVideoLibraryStats,
  isVideoLessonCompleted,
  loadVideoProgress,
  type VideoProgressMap,
} from "@/lib/hoeren/video-progress";

const FILTER_OPTIONS = ["Barchasi", ...HOEREN_LEVELS] as const;

export function VideoLibraryClient() {
  const [level, setLevel] = useState<string>("Barchasi");
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<VideoProgressMap>({});

  const allVideoTracks = useMemo(
    () => HOEREN_TRACKS.filter((t) => t.lines && t.lines.length > 0),
    [],
  );

  useEffect(() => {
    const sync = () => setProgress(loadVideoProgress());
    queueMicrotask(sync);
    window.addEventListener("lummeo:video-progress-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lummeo:video-progress-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const stats = useMemo(
    () => computeVideoLibraryStats(allVideoTracks, progress),
    [allVideoTracks, progress],
  );

  const nextTrack = useMemo(() => {
    return (
      allVideoTracks.find(
        (t) => !isVideoLessonCompleted(progress[t.id], t.lines?.length ?? 0),
      ) ?? allVideoTracks[0]
    );
  }, [allVideoTracks, progress]);

  const tracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allVideoTracks.filter((t) => {
      if (level !== "Barchasi" && t.level !== level) return false;
      if (onlyWithVideo && (!t.videos || t.videos.length === 0)) return false;
      if (!q) return true;
      return (
        t.title_uz.toLowerCase().includes(q) ||
        t.subtitle_uz.toLowerCase().includes(q) ||
        t.level.toLowerCase().includes(q) ||
        t.transcript_de.toLowerCase().includes(q) ||
        t.vocab.some(
          (v) =>
            v.de.toLowerCase().includes(q) || v.uz.toLowerCase().includes(q),
        )
      );
    });
  }, [allVideoTracks, level, onlyWithVideo, query]);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl space-y-6 pb-24 md:pb-10">
        {/* Aurora Hero + Overall Progress */}
        <section className="relative overflow-hidden rounded-[var(--lm-radius-xl)] border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-[var(--lm-shadow-floating)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-[#F59E0B]/20 blur-3xl"
          />
          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-3 lg:col-span-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-extrabold text-[#FFE29A]">
                <LummeoIcon name="play" className="size-3.5" />
                VIDEO DARSLAR · A1–C2
              </span>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Real suhbatlarni tinglab, gapirib o‘rganing
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-white/85">
                Har bir darsda nemischa video/audio, gap-gap subtitr,
                so‘zlarni «So‘zlarim»ga saqlash, ovozli gapirish mashqi va
                tushunish testi jamlangan.
              </p>
              {nextTrack ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/video/${nextTrack.id}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 text-sm font-extrabold text-[#171449] shadow-md transition hover:bg-[#FFE29A]"
                  >
                    <LummeoIcon name="play" className="size-4" />
                    {stats.completedCount > 0 || stats.watchedCount > 0
                      ? `Davom ettirish (${nextTrack.level})`
                      : `Birinchi darsni boshlash (${nextTrack.level})`}
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                  <Link
                    href="/hoeren"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    <LummeoIcon name="headphones" className="size-4" />
                    Hören testlari
                  </Link>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md lg:col-span-4">
              <div className="flex items-center gap-4">
                <ProgressRing
                  value={stats.completionPct}
                  tone="amber"
                  size={68}
                  strokeWidth={6}
                  label="Video darslar jarayoni"
                >
                  <span className="font-display text-sm font-extrabold text-white tabular-nums">
                    {stats.completedCount}/{stats.totalCount}
                  </span>
                </ProgressRing>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFE29A]">
                    Sizning natijangiz
                  </p>
                  <p className="text-sm font-extrabold text-white">
                    {stats.completedCount} ta dars yakunlandi
                  </p>
                  <p className="text-xs text-white/80 tabular-nums">
                    {stats.practicedLinesTotal} ta gap talaffuz mashqida
                    tekshirildi
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filters + Search */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 sm:max-w-sm">
              <label htmlFor="video-library-search" className="sr-only">
                Video darslardan qidirish
              </label>
              <SearchField
                id="video-library-search"
                value={query}
                onChange={setQuery}
                placeholder="Mavzu, daraja yoki so‘z qidiring..."
                aria-label="Video darslardan qidirish"
              />
            </div>

            <Chip
              selected={onlyWithVideo}
              onClick={() => setOnlyWithVideo((v) => !v)}
              icon={<LummeoIcon name="play" className="size-3.5" />}
            >
              Faqat videoli
            </Chip>
          </div>

          <div
            role="group"
            aria-label="Daraja bo‘yicha filtrlash"
            className="flex flex-wrap gap-2"
          >
            {FILTER_OPTIONS.map((lvl) => (
              <Chip
                key={lvl}
                selected={level === lvl}
                onClick={() => setLevel(lvl)}
                className="px-3.5 text-xs font-extrabold"
              >
                {lvl}
              </Chip>
            ))}
          </div>
        </div>

        {/* Lesson Grid */}
        {tracks.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {tracks.map((track) => {
              const coverVideo = track.videos?.[0];
              const entry = progress[track.id];
              const totalLines = track.lines?.length ?? 0;
              const practicedCount = entry?.practicedLines.length ?? 0;
              const done = isVideoLessonCompleted(entry, totalLines);
              const started =
                Boolean(entry?.watched) ||
                practicedCount > 0 ||
                (entry?.quizAttempts ?? 0) > 0;
              const pct = done
                ? 100
                : totalLines > 0
                  ? Math.round((practicedCount / totalLines) * 100)
                  : 0;

              return (
                <LummeoCard
                  key={track.id}
                  padding="none"
                  className="flex min-w-0 flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* 16:9 Cover */}
                    <Link
                      href={`/video/${track.id}`}
                      aria-label={`${track.title_uz} darsini ochish`}
                      className="group relative block aspect-video w-full overflow-hidden bg-[#171449]"
                    >
                      {coverVideo ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element -- public YouTube thumbnail CDN */}
                          <img
                            src={`https://img.youtube.com/vi/${coverVideo.youtubeId}/hqdefault.jpg`}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30 transition-colors group-hover:bg-black/40" />
                          <span className="absolute inset-0 grid place-items-center">
                            <span className="grid size-14 place-items-center rounded-full bg-white/95 text-[var(--lm-primary)] shadow-lg transition-transform group-hover:scale-105">
                              <LummeoIcon
                                name="play"
                                className="size-6 translate-x-0.5"
                              />
                            </span>
                          </span>
                        </>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] px-6 text-center text-white">
                          <span className="grid size-13 place-items-center rounded-2xl border border-white/25 bg-white/10">
                            <LummeoIcon
                              name="headphones"
                              className="size-6 text-[#FFE29A]"
                            />
                          </span>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-white/85">
                            Audio + Interaktiv dialog
                          </span>
                        </div>
                      )}

                      {/* Top Overlay Badges */}
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-full bg-[#171449]/90 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-xs">
                            {track.level}
                          </span>
                          {track.videos && track.videos.length > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                              <LummeoIcon name="play" className="size-3" />
                              {track.videos.length > 1
                                ? `${track.videos.length} ta video`
                                : "Video"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                              <LummeoIcon
                                name="headphones"
                                className="size-3"
                              />
                              Audio dars
                            </span>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums backdrop-blur-xs">
                          <LummeoIcon name="clock" className="size-3" />
                          {track.duration_label}
                        </span>
                      </div>

                      {done ? (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
                          <LummeoIcon name="check" className="size-3" />
                          Yakunlangan
                        </span>
                      ) : null}
                    </Link>

                    {/* Body */}
                    <div className="space-y-3 p-5">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="font-display text-lg font-extrabold text-[var(--lm-ink)]">
                            {track.title_uz}
                          </h2>
                        </div>
                        <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                          {track.subtitle_uz}
                        </p>
                      </div>

                      {track.grammarNotes?.[0] ? (
                        <div className="rounded-xl border border-[var(--lm-primary)]/20 bg-[var(--lm-primary-soft)]/45 px-3 py-1.5 text-[11px] font-bold text-[var(--lm-primary)]">
                          Qoida: {track.grammarNotes[0].titleUz}
                        </div>
                      ) : null}

                      {/* Vocab preview chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {track.vocab.slice(0, 3).map((v) => (
                          <span
                            key={v.de}
                            className="inline-flex items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2 py-0.5 text-[11px] font-bold text-[var(--lm-ink)]"
                          >
                            {v.de}
                          </span>
                        ))}
                        <Badge tone="neutral">{totalLines} gap</Badge>
                        <Badge tone="neutral">
                          {track.questions.length} test
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Progress + CTA */}
                  <div className="space-y-3 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/45 px-5 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--lm-ink-secondary)] tabular-nums">
                        <span>
                          Gapirish mashqi: {practicedCount}/{totalLines}
                        </span>
                        <span>
                          {entry?.quizBestPct !== null &&
                          entry?.quizBestPct !== undefined
                            ? `Test: ${entry.quizBestPct}%`
                            : entry?.watched
                              ? "Ko‘rildi"
                              : "Boshlanmagan"}
                        </span>
                      </div>
                      <ProgressBar
                        value={pct}
                        tone={done ? "success" : "primary"}
                        label={`${track.title_uz} jarayoni`}
                        className="h-2"
                      />
                    </div>

                    <Link
                      href={`/video/${track.id}`}
                      className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] px-4 text-sm font-bold transition ${
                        done
                          ? "border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                          : "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-[var(--lm-glow-primary)] hover:bg-[var(--lm-primary-hover)]"
                      }`}
                    >
                      <LummeoIcon
                        name={done ? "refresh" : "play"}
                        className="size-4"
                      />
                      {done
                        ? "Qayta ko‘rish va takrorlash"
                        : started
                          ? "Davom ettirish"
                          : "Darsni boshlash"}
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </Link>
                  </div>
                </LummeoCard>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Bu filtr bo‘yicha video dars topilmadi"
            description="Boshqa darajani tanlang yoki qidiruv so‘zini tozalang."
            actionLabel="Barcha darslarni ko‘rish"
            onAction={() => {
              setLevel("Barchasi");
              setOnlyWithVideo(false);
              setQuery("");
            }}
          />
        )}
      </div>
    </Shell>
  );
}
