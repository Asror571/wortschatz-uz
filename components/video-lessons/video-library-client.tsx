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
import { VideoCover } from "@/components/video-lessons/video-cover";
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
  const [onlyPending, setOnlyPending] = useState(false);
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

  const curriculumTotals = useMemo(() => {
    const levelCounts: Record<string, number> = {
      Barchasi: allVideoTracks.length,
    };
    let youtubeVideos = 0;
    let vocabCount = 0;
    let questionCount = 0;
    for (const t of allVideoTracks) {
      levelCounts[t.level] = (levelCounts[t.level] ?? 0) + 1;
      youtubeVideos += t.videos?.length ?? 0;
      vocabCount += t.vocab.length;
      questionCount += t.questions.length;
    }
    return { levelCounts, youtubeVideos, vocabCount, questionCount };
  }, [allVideoTracks]);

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
      if (
        onlyPending &&
        isVideoLessonCompleted(progress[t.id], t.lines?.length ?? 0)
      ) {
        return false;
      }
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
  }, [allVideoTracks, level, onlyPending, progress, query]);

  return (
    <Shell>
      <div className="mx-auto max-w-[1380px] space-y-6 pb-24 md:pb-10">
        {/* Aurora Hero + Featured Cover Preview + Progress */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-[var(--lm-shadow-floating)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-[#F59E0B]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/3 size-48 rounded-full bg-[#7C76F0]/25 blur-3xl"
          />
          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-3.5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-extrabold text-[#FFE29A]">
                  <LummeoIcon name="play" className="size-3.5" />
                  VIDEO DARSLAR · {allVideoTracks.length} TA REAL SUHBAT
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/85">
                  {curriculumTotals.youtubeVideos} video ·{" "}
                  {curriculumTotals.vocabCount} so‘z ·{" "}
                  {curriculumTotals.questionCount} test
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/85">
                  DW & Easy German
                </span>
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-tight">
                Real suhbatlarni ko‘rib, tinglab va gapirib o‘rganing
              </h1>
              <p className="max-w-xl text-sm leading-6 text-white/85">
                Har bir video dars: bosiladigan nemischa subtitrlar, rangli
                artikllar, 0.5x–1x audio, «So‘zlarim»ga saqlash, qoida tahlili
                va test.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {nextTrack ? (
                  <Link
                    href={`/video/${nextTrack.id}`}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 text-sm font-extrabold text-[#171449] shadow-md transition hover:bg-[#FFE29A]"
                  >
                    <LummeoIcon name="play" className="size-4" />
                    {stats.completedCount > 0 || stats.watchedCount > 0
                      ? `Davom ettirish (${nextTrack.level})`
                      : `Birinchi darsni boshlash (${nextTrack.level})`}
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                ) : null}
                <Link
                  href="/hoeren"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <LummeoIcon name="headphones" className="size-4" />
                  Hören testlari
                </Link>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              {/* Featured Next Video Cover */}
              {nextTrack ? (
                <Link
                  href={`/video/${nextTrack.id}`}
                  className="group block overflow-hidden rounded-2xl border border-white/20 bg-black/30 shadow-lg transition hover:border-[#F59E0B]/60"
                >
                  <VideoCover
                    trackId={nextTrack.id}
                    level={nextTrack.level}
                    titleDe={nextTrack.videos?.[0]?.title_de ?? nextTrack.title_uz}
                    durationLabel={nextTrack.duration_label}
                    youtubeId={nextTrack.videos?.[0]?.youtubeId}
                    videoCount={nextTrack.videos?.length ?? 0}
                  />
                </Link>
              ) : null}

              <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                <ProgressRing
                  value={stats.completionPct}
                  tone="amber"
                  size={56}
                  strokeWidth={5}
                  label="Video darslar jarayoni"
                >
                  <span className="font-display text-xs font-extrabold text-white tabular-nums">
                    {stats.completedCount}/{stats.totalCount}
                  </span>
                </ProgressRing>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFE29A]">
                    Video progress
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
            <div className="min-w-0 flex-1 sm:max-w-md">
              <label htmlFor="video-library-search" className="sr-only">
                Video darslardan qidirish
              </label>
              <SearchField
                id="video-library-search"
                value={query}
                onChange={setQuery}
                placeholder="Mavzu, daraja yoki nemischa so‘z qidiring..."
                aria-label="Video darslardan qidirish"
              />
            </div>

            <Chip
              selected={onlyPending}
              onClick={() => setOnlyPending((v) => !v)}
              icon={<LummeoIcon name="sparkles" className="size-3.5" />}
            >
              Faqat yakunlanmaganlar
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
                {lvl} ({curriculumTotals.levelCounts[lvl] ?? 0})
              </Chip>
            ))}
          </div>
        </div>

        {/* 3-Column Editorial Video Cover Gallery */}
        {tracks.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
                  className="flex min-w-0 flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-[var(--lm-primary)]/45 hover:shadow-[var(--lm-glow-primary)]"
                >
                  <div>
                    <Link
                      href={`/video/${track.id}`}
                      aria-label={`${track.title_uz} darsini ochish`}
                      className="group block"
                    >
                      <VideoCover
                        trackId={track.id}
                        level={track.level}
                        titleDe={coverVideo?.title_de ?? track.title_uz}
                        durationLabel={track.duration_label}
                        youtubeId={coverVideo?.youtubeId}
                        videoCount={track.videos?.length ?? 0}
                        completed={done}
                      />
                    </Link>

                    {/* Body */}
                    <div className="space-y-3 p-4 sm:p-5">
                      <div className="space-y-1">
                        <h2 className="font-display text-base font-extrabold leading-snug text-[var(--lm-ink)] sm:text-lg">
                          {track.title_uz}
                        </h2>
                        <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                          {track.subtitle_uz}
                        </p>
                      </div>

                      {track.grammarNotes?.[0] ? (
                        <div className="rounded-xl border border-[var(--lm-primary)]/20 bg-[var(--lm-primary-soft)]/50 px-3 py-1.5 text-[11px] font-bold text-[var(--lm-primary)]">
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
                  <div className="space-y-3 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/45 px-4 py-3.5 sm:px-5">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--lm-ink-secondary)] tabular-nums">
                        <span>
                          Gapirish: {practicedCount}/{totalLines}
                        </span>
                        <span>
                          {entry?.quizBestPct !== null &&
                          entry?.quizBestPct !== undefined
                            ? `Test: ${entry.quizBestPct}%`
                            : entry?.watched
                              ? "Ko‘rildi"
                              : "Yangi"}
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
                        ? "Qayta ko‘rish"
                        : started
                          ? "Davom ettirish"
                          : "Ko‘rish va mashq qilish"}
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
              setOnlyPending(false);
              setQuery("");
            }}
          />
        )}
      </div>
    </Shell>
  );
}
