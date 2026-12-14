"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  SegmentedControl,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { SpeakButton } from "@/components/audio/speak-button";
import { VoiceInputButton } from "@/components/search/voice-input";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import {
  loadSavedSearchWords,
  saveSearchWord,
  toggleSavedSearchWord,
  type SavedSearchWord,
} from "@/lib/search/saved-words-store";
import {
  isVideoLessonCompleted,
  loadVideoProgress,
  markVideoWatched,
  recordVideoLinePracticed,
  recordVideoQuizResult,
  type VideoTrackProgress,
} from "@/lib/hoeren/video-progress";
import type {
  HoerenLevel,
  HoerenTrack,
  HoerenVideo,
} from "@/lib/hoeren/tracks";
import type {
  SpeakingCheckResult,
  SpeakingInputChannel,
} from "@/lib/speaking/evaluator";

type Tab = "subtitr" | "sozlar" | "gapirish" | "test";

const TABS: { value: Tab; label: string }[] = [
  { value: "subtitr", label: "Subtitr" },
  { value: "sozlar", label: "So‘zlar" },
  { value: "gapirish", label: "Gapirish" },
  { value: "test", label: "Test" },
];

export interface NextVideoTrackSummary {
  id: string;
  level: HoerenLevel;
  title_uz: string;
}

export function VideoLessonClient({
  track,
  nextTrack = null,
}: {
  track: HoerenTrack;
  nextTrack?: NextVideoTrackSummary | null;
}) {
  const [tab, setTab] = useState<Tab>("subtitr");
  const [speakingLineIdx, setSpeakingLineIdx] = useState(0);
  const [trackProgress, setTrackProgress] = useState<VideoTrackProgress | undefined>(
    undefined,
  );
  const lines = track.lines ?? [];

  useEffect(() => {
    const sync = () => {
      const map = loadVideoProgress();
      setTrackProgress(map[track.id]);
    };
    queueMicrotask(sync);
    window.addEventListener("lummeo:video-progress-updated", sync);
    return () => {
      window.removeEventListener("lummeo:video-progress-updated", sync);
    };
  }, [track.id]);

  const practicedLines = trackProgress?.practicedLines ?? [];
  const lessonCompleted = isVideoLessonCompleted(trackProgress, lines.length);

  const stepsDoneCount =
    (trackProgress?.watched ? 1 : 0) +
    (practicedLines.length > 0 ? 1 : 0) +
    (trackProgress?.quizBestPct !== null &&
    trackProgress?.quizBestPct !== undefined &&
    trackProgress.quizBestPct >= 60
      ? 1
      : 0);
  const overallStepPct = lessonCompleted
    ? 100
    : Math.round((stepsDoneCount / 3) * 100);

  function handleMarkWatched() {
    const updated = markVideoWatched(track.id);
    setTrackProgress(updated[track.id]);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 md:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/video"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
          >
            <LummeoIcon name="arrowLeft" className="size-3.5" />
            Barcha video darslar
          </Link>
          {lessonCompleted ? (
            <Badge tone="success">
              <LummeoIcon name="check" className="size-3" />
              Dars yakunlangan
            </Badge>
          ) : null}
        </div>

        {/* Lesson Header */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{track.level}</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lm-ink-muted)] tabular-nums">
              <LummeoIcon name="headphones" className="size-3.5" />
              {track.duration_label} · {lines.length || track.questions.length}{" "}
              gap · {track.questions.length} test
            </span>
          </div>
          <h1 className="font-display text-xl font-black text-[var(--lm-ink)] sm:text-2xl">
            {track.title_uz}
          </h1>
          <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
            {track.subtitle_uz}
          </p>
        </div>

        {/* Lesson Step Progress Strip */}
        <LummeoCard padding="sm" className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[var(--lm-ink)]">Dars bosqichlari</span>
            <span className="text-[var(--lm-ink-secondary)] tabular-nums">
              {overallStepPct}% bajarildi
            </span>
          </div>
          <ProgressBar
            value={overallStepPct}
            tone={lessonCompleted ? "success" : "primary"}
            label="Video dars jarayoni"
            className="h-2"
          />
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                trackProgress?.watched
                  ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                  : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
              }`}
            >
              <LummeoIcon
                name={trackProgress?.watched ? "check" : "play"}
                className="size-3"
              />
              {track.videos && track.videos.length > 0 ? "Video" : "Audio"}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                practicedLines.length > 0
                  ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                  : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
              }`}
            >
              <LummeoIcon
                name={practicedLines.length > 0 ? "check" : "mic"}
                className="size-3"
              />
              Gapirish ({practicedLines.length}/{lines.length})
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                trackProgress?.quizBestPct !== null &&
                trackProgress?.quizBestPct !== undefined &&
                trackProgress.quizBestPct >= 60
                  ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                  : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
              }`}
            >
              <LummeoIcon
                name={
                  trackProgress?.quizBestPct !== null &&
                  trackProgress?.quizBestPct !== undefined &&
                  trackProgress.quizBestPct >= 60
                    ? "check"
                    : "target"
                }
                className="size-3"
              />
              Test
              {trackProgress?.quizBestPct !== null &&
              trackProgress?.quizBestPct !== undefined
                ? ` (${trackProgress.quizBestPct}%)`
                : ""}
            </span>
          </div>
        </LummeoCard>

        {/* Video Player or Aurora Audio Card */}
        {track.videos && track.videos.length > 0 ? (
          <VideoSection
            videos={track.videos}
            onStartPlay={handleMarkWatched}
          />
        ) : (
          <div className="rounded-[20px] border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#FFE29A]">
                  <LummeoIcon name="headphones" className="size-3" />
                  Audio va Interaktiv dialog ({track.level})
                </span>
                <p className="text-sm font-bold text-white">
                  {track.level} darajasi uchun maxsus nutq va akademik uslub
                </p>
                <p className="text-xs text-white/80">
                  Avval to‘liq audio matnni tinglang, so‘ng subtitr va testni
                  bajaring.
                </p>
              </div>
              <SpeakButton
                text={track.transcript_de}
                label="To‘liq matnni tinglash"
                onTriggered={handleMarkWatched}
              />
            </div>
          </div>
        )}

        {/* Lummeo Practice Dialogue Audio Bar */}
        <LummeoCard
          padding="sm"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--lm-ink)]">
              Lummeo amaliy dialogi ({track.level})
            </p>
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              Matnni nemischa tinglab, gap-gap takrorlang
            </p>
          </div>
          <SpeakButton
            text={track.transcript_de}
            label="Butun matnni tinglash"
            onTriggered={handleMarkWatched}
          />
        </LummeoCard>

        <SegmentedControl<Tab>
          ariaLabel="Video dars rejimi"
          value={tab}
          onChange={setTab}
          options={TABS}
        />

        {tab === "subtitr" && (
          <SubtitrTab
            lines={lines}
            practicedLines={practicedLines}
            onPracticeLine={(idx) => {
              setSpeakingLineIdx(idx);
              setTab("gapirish");
            }}
          />
        )}
        {tab === "sozlar" && <SozlarTab track={track} />}
        {tab === "gapirish" && (
          <GapirishTab
            trackId={track.id}
            level={track.level}
            lines={lines}
            lineIndex={speakingLineIdx}
            onLineIndexChange={setSpeakingLineIdx}
            practicedLines={practicedLines}
            onLinePracticed={(idx) => {
              const updated = recordVideoLinePracticed(
                track.id,
                idx,
                lines.length,
              );
              setTrackProgress(updated[track.id]);
            }}
          />
        )}
        {tab === "test" && (
          <TestTab
            track={track}
            nextTrack={nextTrack}
            onCompleted={(pct) => {
              const updated = recordVideoQuizResult(track.id, pct);
              setTrackProgress(updated[track.id]);
            }}
          />
        )}

        {/* Footer Links (Zero nested button inside <a>) */}
        <LummeoCard
          padding="sm"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-xs text-[var(--lm-ink-secondary)]">
            {nextTrack
              ? `Keyingi dars: ${nextTrack.title_uz}`
              : "Qo‘shimcha tinglab tushunish testlarini ham yechishingiz mumkin."}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/hoeren"
              className="inline-flex min-h-10 items-center justify-center rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3.5 text-xs font-bold text-[var(--lm-ink)] transition hover:border-[var(--lm-primary)]"
            >
              Hören testlari
            </Link>
            {nextTrack ? (
              <Link
                href={`/video/${nextTrack.id}`}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] bg-[var(--lm-primary)] px-4 text-xs font-bold text-[var(--lm-on-primary)] transition hover:bg-[var(--lm-primary-hover)]"
              >
                Keyingi dars ({nextTrack.level})
                <LummeoIcon name="arrowRight" className="size-3.5" />
              </Link>
            ) : null}
          </div>
        </LummeoCard>
      </div>
    </Shell>
  );
}

/**
 * Click-to-load YouTube embed: shows the real video's own public thumbnail
 * first and only mounts the actual iframe once the learner taps play.
 */
function VideoSection({
  videos,
  onStartPlay,
}: {
  videos: HoerenVideo[];
  onStartPlay: () => void;
}) {
  const [index, setIndex] = useState(0);
  const active = videos[index] ?? videos[0];

  return (
    <div className="space-y-2.5">
      {videos.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {videos.map((v, i) => (
            <button
              key={v.youtubeId}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`min-h-10 rounded-xl border px-3 text-xs font-extrabold transition cursor-pointer ${
                i === index
                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white shadow-xs"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
              }`}
            >
              {i === 0 ? "1. Qisqa qism" : "2. To‘liq video"}
            </button>
          ))}
        </div>
      )}
      <VideoEmbed
        key={active.youtubeId}
        video={active}
        onStartPlay={onStartPlay}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
          {active.title_de} · {active.source_label_uz}
        </p>
        <a
          href={active.course_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-extrabold text-[var(--lm-primary)] hover:underline"
        >
          {active.link_label_uz}
        </a>
      </div>
    </div>
  );
}

function VideoEmbed({
  video,
  onStartPlay,
}: {
  video: HoerenVideo;
  onStartPlay: () => void;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="overflow-hidden rounded-[18px] border border-[var(--lm-border)] bg-black shadow-sm">
      <div className="relative aspect-video w-full">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title_de}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setPlaying(true);
              onStartPlay();
            }}
            aria-label={`${video.title_de} — videoni ishga tushirish`}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- external YouTube thumbnail CDN, not a local/optimizable asset */}
            <img
              src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/35" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-105">
                <LummeoIcon
                  name="play"
                  className="size-7 translate-x-0.5 text-[var(--lm-primary)]"
                />
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function SubtitrTab({
  lines,
  practicedLines,
  onPracticeLine,
}: {
  lines: { de: string; uz: string }[];
  practicedLines: number[];
  onPracticeLine: (index: number) => void;
}) {
  const [showUzbek, setShowUzbek] = useState(true);

  if (!lines.length) {
    return (
      <LummeoCard padding="md">
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Bu dars uchun gap-gap matn hali tayyorlanmagan.
        </p>
      </LummeoCard>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[var(--lm-ink-secondary)]">
          Har bir gapni tinglang yoki to‘g‘ridan-to‘g‘ri talaffuz mashqiga
          o‘ting.
        </p>
        <button
          type="button"
          aria-pressed={showUzbek}
          onClick={() => setShowUzbek((v) => !v)}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition cursor-pointer ${
            showUzbek
              ? "border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
              : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
          }`}
        >
          <LummeoIcon name="globe" className="size-3.5" />
          {showUzbek ? "Tarjimani yashirish" : "Tarjimani ko‘rsatish"}
        </button>
      </div>

      <div className="space-y-2.5">
        {lines.map((line, idx) => {
          const isPracticed = practicedLines.includes(idx);
          return (
            <LummeoCard
              key={idx}
              padding="sm"
              className="flex flex-wrap items-start gap-3 sm:flex-nowrap"
            >
              <span
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg text-[11px] font-black ${
                  isPracticed
                    ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                    : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)]"
                }`}
                title={isPracticed ? "Gapirish mashqida bajarilgan" : undefined}
              >
                {isPracticed ? (
                  <LummeoIcon name="check" className="size-3.5" />
                ) : (
                  idx + 1
                )}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <p lang="de" className="text-sm font-bold text-[var(--lm-ink)]">
                  {line.de}
                </p>
                {showUzbek ? (
                  <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                    {line.uz}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <SpeakButton
                  text={line.de}
                  label="Shu gapni tinglash"
                  className="h-10 w-10"
                />
                <button
                  type="button"
                  onClick={() => onPracticeLine(idx)}
                  aria-label={`${idx + 1}-gapni gapirib mashq qilish`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-2.5 text-xs font-bold text-[var(--lm-primary)] transition hover:border-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer"
                >
                  <LummeoIcon name="mic" className="size-3.5" />
                  <span className="hidden sm:inline">Mashq</span>
                </button>
              </div>
            </LummeoCard>
          );
        })}
      </div>
    </div>
  );
}

function normalizeVocabPayload(
  trackId: string,
  level: HoerenLevel,
  v: { de: string; uz: string },
) {
  const cleanDe = v.de.trim();
  const articleMatch = cleanDe.match(/^(der|die|das)\s+(.+)$/i);
  const article = articleMatch
    ? (articleMatch[1].toLowerCase() as "der" | "die" | "das")
    : null;
  const lemma = articleMatch ? articleMatch[2].trim() : cleanDe;
  const slug = cleanDe
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/gi, "-")
    .replace(/^-|-$/g, "");

  return {
    id: `video-${trackId}-${slug}`,
    lemma,
    article,
    pos: article ? "noun" : "phrase",
    cefr: level,
    translationUz: v.uz,
  };
}

function SozlarTab({ track }: { track: HoerenTrack }) {
  const [savedItems, setSavedItems] = useState<SavedSearchWord[]>([]);
  const [bulkStatus, setBulkStatus] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setSavedItems(loadSavedSearchWords());
    queueMicrotask(sync);
    window.addEventListener("lummeo:saved-words-updated", sync);
    return () => {
      window.removeEventListener("lummeo:saved-words-updated", sync);
    };
  }, []);

  const savedSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of savedItems) {
      set.add(item.id);
      set.add(item.lemma.toLowerCase());
    }
    return set;
  }, [savedItems]);

  function handleSaveAll() {
    let addedCount = 0;
    for (const v of track.vocab) {
      const payload = normalizeVocabPayload(track.id, track.level, v);
      const res = saveSearchWord(payload);
      if (res.added) addedCount += 1;
    }
    setSavedItems(loadSavedSearchWords());
    setBulkStatus(
      addedCount > 0
        ? `${addedCount} ta so‘z «So‘zlarim» ro‘yxatiga qo‘shildi`
        : "Barcha so‘zlar allaqachon «So‘zlarim»da saqlangan",
    );
  }

  return (
    <LummeoCard padding="md" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black text-[var(--lm-ink)]">
            Kalit so‘zlar · {track.vocab.length}
          </h2>
          <p className="text-xs text-[var(--lm-ink-secondary)]">
            So‘zlarni «So‘zlarim» kartochkalariga bir bosishda qo‘shing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] px-3 text-xs font-extrabold text-[var(--lm-primary)] transition hover:bg-[var(--lm-primary)] hover:text-white cursor-pointer"
        >
          <LummeoIcon name="plus" className="size-3.5" />
          Barchasini saqlash
        </button>
      </div>

      {bulkStatus ? <Toast tone="success" title={bulkStatus} /> : null}

      <div className="space-y-2.5">
        {track.vocab.map((v) => {
          const payload = normalizeVocabPayload(track.id, track.level, v);
          const isSaved =
            savedSet.has(payload.id) ||
            savedSet.has(payload.lemma.toLowerCase());
          return (
            <div
              key={v.de}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 px-3.5 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p
                  lang="de"
                  className="text-sm font-extrabold text-[var(--lm-ink)]"
                >
                  {v.de}
                </p>
                <p className="text-xs text-[var(--lm-ink-secondary)]">{v.uz}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <SpeakButton
                  text={v.de}
                  label={`${v.de} so‘zini tinglash`}
                  className="h-10 w-10"
                />
                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() => {
                    const res = toggleSavedSearchWord(payload);
                    setSavedItems(res.items);
                  }}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition cursor-pointer ${
                    isSaved
                      ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                      : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                  }`}
                >
                  <LummeoIcon
                    name={isSaved ? "check" : "plus"}
                    className="size-3.5"
                  />
                  {isSaved ? "Saqlangan" : "Saqlash"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[var(--lm-border)] pt-3">
        <Link
          href="/words"
          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
        >
          «So‘zlarim» bo‘limida kartochkalarda takrorlash
          <LummeoIcon name="arrowRight" className="size-3.5" />
        </Link>
      </div>
    </LummeoCard>
  );
}

function GapirishTab({
  trackId,
  level,
  lines,
  lineIndex,
  onLineIndexChange,
  practicedLines,
  onLinePracticed,
}: {
  trackId: string;
  level: HoerenLevel;
  lines: { de: string; uz: string }[];
  lineIndex: number;
  onLineIndexChange: (index: number) => void;
  practicedLines: number[];
  onLinePracticed: (index: number) => void;
}) {
  const [transcript, setTranscript] = useState("");
  const [inputChannel, setInputChannel] = useState<SpeakingInputChannel>("text");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SpeakingCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [micMsg, setMicMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const awardedLinesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  if (!lines.length) {
    return (
      <LummeoCard padding="md">
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Bu dars uchun gapirish mashqi hali tayyorlanmagan.
        </p>
      </LummeoCard>
    );
  }

  const safeIdx = Math.min(Math.max(0, lineIndex), lines.length - 1);
  const activeLine = lines[safeIdx];

  function resetAttempt() {
    setTranscript("");
    setResult(null);
    setError(null);
    setMicMsg(null);
    setInputChannel("text");
    setAudioBlob(null);
    setAudioUrl(null);
  }

  async function toggleAudioRecording() {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }

    setMicMsg(null);
    setError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicMsg(
        "Ovoz yozish qo‘llab-quvvatlanmadi. Quyidagi matn maydoniga yozib tekshirishingiz mumkin.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setInputChannel("audio");
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      };
      recorderRef.current = rec;
      setSeconds(0);
      setAudioBlob(null);
      setAudioUrl(null);
      rec.start();
      setRecording(true);
    } catch {
      setMicMsg(
        "Mikrofonga ruxsat berilmadi. Brauzer/Telegram sozlamasidan ruxsat bering yoki matn bilan tekshiring.",
      );
    }
  }

  async function checkLine() {
    if (!transcript.trim() && !audioBlob) return;
    setBusy(true);
    setError(null);
    let effectiveTranscript = transcript.trim();
    const channel: SpeakingInputChannel = audioBlob ? "audio" : inputChannel;

    try {
      if (!effectiveTranscript && audioBlob) {
        const form = new FormData();
        form.set("level", level);
        form.set("promptDe", activeLine.de);
        form.set("durationSeconds", String(Math.max(1, seconds)));
        form.set(
          "audio",
          new File([audioBlob], "video-line.webm", {
            type: audioBlob.type || "audio/webm",
          }),
        );
        const gradeRes = await fetch("/api/tests/grade-speaking", {
          method: "POST",
          body: form,
        });
        if (gradeRes.ok) {
          const gradeData = (await gradeRes.json().catch(() => ({}))) as {
            rubric?: { transcript?: string };
          };
          const spoken = gradeData.rubric?.transcript?.trim();
          if (spoken) {
            effectiveTranscript = spoken;
            setTranscript(spoken);
          }
        }
      }

      if (!effectiveTranscript) {
        setError(
          "Yozilgan ovozdan matn ajratilmadi. Qayta gapirib ko‘ring yoki matn ko‘rinishida kiriting.",
        );
        return;
      }

      const res = await fetch("/api/speaking/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: "video-line",
          transcript: effectiveTranscript,
          targetSentenceDe: activeLine.de,
          mode: "repeat",
          inputChannel: channel,
          hasAudio: Boolean(audioBlob),
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(
          body?.error ?? "Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.",
        );
        return;
      }
      const data = (await res.json()) as SpeakingCheckResult;
      setResult(data);
      onLinePracticed(safeIdx);
      if (!awardedLinesRef.current.has(safeIdx)) {
        awardedLinesRef.current.add(safeIdx);
        recordLearningActivity({
          xpEarned: 6,
          lessonIncrement: 0,
          type: "test_complete",
          sourceType: `video_lesson_speaking_${trackId}`,
        });
      }
    } catch {
      setError("Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <LummeoCard padding="md" className="space-y-4">
        {/* Line Selector Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {lines.map((_, i) => {
              const practiced = practicedLines.includes(i);
              const current = i === safeIdx;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onLineIndexChange(i);
                    resetAttempt();
                  }}
                  aria-label={`${i + 1}-gapni tanlash`}
                  aria-current={current ? "step" : undefined}
                  className={`grid size-8 place-items-center rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                    current
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : practiced
                        ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                        : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <SpeakButton text={activeLine.de} label="Namunani eshitish" />
        </div>

        <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-3.5">
          <p className="text-[11px] font-black uppercase tracking-wider text-[var(--lm-ink-muted)]">
            Gap {safeIdx + 1} / {lines.length}
          </p>
          <p lang="de" className="mt-1 text-sm font-bold text-[var(--lm-ink)]">
            “{activeLine.de}”
          </p>
          <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
            {activeLine.uz}
          </p>
        </div>

        {/* Voice Controls (Web Speech STT + MediaRecorder fallback) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <VoiceInputButton
            locale="de-DE"
            onTranscript={(spoken) => {
              setTranscript(spoken);
              setInputChannel("stt");
              setAudioBlob(null);
              setAudioUrl(null);
              setResult(null);
              setError(null);
            }}
            onUnsupported={(msg) => setMicMsg(msg)}
          />
          <button
            type="button"
            onClick={() => void toggleAudioRecording()}
            className={`inline-flex min-h-11 items-center gap-2 rounded-[14px] border px-3.5 text-xs font-bold transition cursor-pointer ${
              recording
                ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
            }`}
          >
            <LummeoIcon
              name={recording ? "stop" : "headphones"}
              className="size-4"
            />
            {recording
              ? `Yozilmoqda · ${seconds}s`
              : audioUrl
                ? "Qayta ovoz yozish"
                : "Audio yozish"}
          </button>
        </div>

        {audioUrl ? (
          <div className="rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3 space-y-2">
            <p className="text-[11px] font-bold text-[var(--lm-ink-secondary)]">
              Yozib olingan ovoz:
            </p>
            <audio src={audioUrl} controls className="h-9 w-full" />
          </div>
        ) : null}

        {/* Text / Transcript Fallback (Always accessible on Telegram WebView & Desktop) */}
        <Textarea
          label="Gapirgan yoki yozgan javobingiz (nemischa)"
          value={transcript}
          onChange={(e) => {
            setTranscript(e.target.value);
            if (!audioBlob && inputChannel !== "stt") {
              setInputChannel("text");
            }
            setResult(null);
            setError(null);
          }}
          rows={2}
          maxChars={320}
          placeholder="Mikrofon bilan ayting yoki bu yerga nemischa gapni yozing..."
        />

        {micMsg && (
          <Toast tone="warning" title="Mikrofon holati" description={micMsg} />
        )}
        {error && <Toast tone="error" title={error} />}

        <LummeoButton
          fullWidth
          loading={busy}
          disabled={!transcript.trim() && !audioBlob}
          onClick={() => void checkLine()}
        >
          <LummeoIcon name="mic" className="size-4" />
          Tekshirish va ball olish
        </LummeoButton>

        {result && (
          <div className="space-y-2.5 border-t border-[var(--lm-border)] pt-3">
            <div className="flex items-center justify-between gap-2">
              <Badge tone={result.pronunciationMeasured ? "indigo" : "amber"}>
                {result.evaluationLabelUz}
              </Badge>
              <span className="font-display text-lg font-black text-[var(--lm-ink)] tabular-nums">
                {result.overallScore}%
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.words.map((w, idx) => (
                <span
                  key={`${w.word}-${idx}`}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                    w.status === "green"
                      ? "border-[#22A06B]/40 bg-[#ECFDF5] text-[#15803D] dark:bg-[#052E16] dark:text-[#4ADE80]"
                      : w.status === "amber"
                        ? "border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309] dark:bg-[#3F2D16] dark:text-[#FBBF24]"
                        : "border-[#F4607A]/40 bg-[#FFF1F3] text-[#BE123C] dark:bg-[#4C0519] dark:text-[#FDA4AF]"
                  }`}
                >
                  {w.word}
                </span>
              ))}
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-[var(--lm-ink-secondary)]">
              {result.tipsUz.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2">
          <LummeoButton
            variant="secondary"
            disabled={safeIdx === 0}
            onClick={() => {
              onLineIndexChange(Math.max(0, safeIdx - 1));
              resetAttempt();
            }}
          >
            <LummeoIcon name="arrowLeft" className="size-4" />
            Oldingi
          </LummeoButton>
          <LummeoButton
            variant="secondary"
            fullWidth
            disabled={safeIdx === lines.length - 1}
            onClick={() => {
              onLineIndexChange(Math.min(lines.length - 1, safeIdx + 1));
              resetAttempt();
            }}
          >
            Keyingi gap
            <LummeoIcon name="arrowRight" className="size-4" />
          </LummeoButton>
        </div>
      </LummeoCard>
    </div>
  );
}

function TestTab({
  track,
  nextTrack,
  onCompleted,
}: {
  track: HoerenTrack;
  nextTrack: NextVideoTrackSummary | null;
  onCompleted: (pct: number) => void;
}) {
  const questions = track.questions;
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const awardedQuizRef = useRef(false);

  if (!questions.length) {
    return (
      <LummeoCard padding="md">
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Bu dars uchun tushunish savollari hali qo‘shilmagan.
        </p>
      </LummeoCard>
    );
  }

  function restart() {
    setQIdx(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    const passed = pct >= 60;
    return (
      <LummeoCard padding="lg" className="space-y-4 text-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
            passed
              ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
              : "bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]"
          }`}
        >
          <LummeoIcon
            name={passed ? "trophy" : "target"}
            className="size-3.5"
          />
          {track.level} · TEST NATIJASI
        </span>
        <h2 className="font-display text-3xl font-black text-[var(--lm-ink)] tabular-nums">
          {pct}% ({score}/{total})
        </h2>
        <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
          {passed
            ? "Zo‘r! Matn mazmunini yaxshi tushundingiz."
            : "Subtitr va kalit so‘zlarni ko‘rib, testni qayta yechib ko‘ring."}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <LummeoButton variant="secondary" onClick={restart}>
            <LummeoIcon name="refresh" className="size-4" />
            Qayta ishlash
          </LummeoButton>
          {nextTrack ? (
            <Link
              href={`/video/${nextTrack.id}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[18px] bg-[var(--lm-primary)] px-5 text-sm font-bold text-[var(--lm-on-primary)] shadow-[var(--lm-glow-primary)] hover:bg-[var(--lm-primary-hover)]"
            >
              Keyingi dars ({nextTrack.level})
              <LummeoIcon name="arrowRight" className="size-4" />
            </Link>
          ) : null}
        </div>
      </LummeoCard>
    );
  }

  const q = questions[qIdx];
  const progressPct = Math.round(((qIdx + 1) / questions.length) * 100);
  const isCorrect = checked && selected === q.correct_answer;

  function checkAnswer() {
    if (!selected || checked) return;
    setChecked(true);
    if (selected === q.correct_answer) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    if (qIdx + 1 >= questions.length) {
      const total = questions.length;
      const pct = Math.round((score / total) * 100);
      setFinished(true);
      onCompleted(pct);
      if (!awardedQuizRef.current) {
        awardedQuizRef.current = true;
        recordLearningActivity({
          xpEarned: pct >= 60 ? 15 : 6,
          lessonIncrement: pct >= 60 ? 1 : 0,
          type: "test_complete",
          sourceType: `video_lesson_quiz_${track.id}`,
        });
      }
      return;
    }
    setQIdx((i) => i + 1);
    setSelected(null);
    setChecked(false);
  }

  return (
    <LummeoCard padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--lm-ink-secondary)]">
        <span>
          Savol {qIdx + 1} / {questions.length}
        </span>
        <span className="tabular-nums">{progressPct}%</span>
      </div>
      <ProgressBar
        value={progressPct}
        label="Video test jarayoni"
        className="h-2"
      />

      <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
        {q.prompt_uz}
      </h2>

      <div className="space-y-2">
        {q.options.map((opt) => {
          const picked = selected === opt;
          const showRight = checked && opt === q.correct_answer;
          const showWrong = checked && picked && opt !== q.correct_answer;
          return (
            <button
              key={opt}
              type="button"
              disabled={checked}
              aria-pressed={picked}
              onClick={() => setSelected(opt)}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left text-sm font-bold transition cursor-pointer disabled:cursor-default ${
                showRight
                  ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                  : showWrong
                    ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                    : picked
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/50"
              }`}
            >
              <span>{opt}</span>
              {showRight ? (
                <LummeoIcon name="check" className="size-4 shrink-0" />
              ) : showWrong ? (
                <LummeoIcon name="x" className="size-4 shrink-0" />
              ) : null}
            </button>
          );
        })}
      </div>

      {checked ? (
        <div
          role="status"
          className={`rounded-2xl border p-3.5 text-xs leading-5 ${
            isCorrect
              ? "border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)] text-[var(--lm-ink)]"
              : "border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)] text-[var(--lm-ink)]"
          }`}
        >
          <p className="font-extrabold">
            {isCorrect
              ? "To‘g‘ri javob!"
              : `Noto‘g‘ri. To‘g‘ri javob: ${q.correct_answer}`}
          </p>
          <p className="mt-1 text-[var(--lm-ink-secondary)]">
            {q.explanation_uz}
          </p>
        </div>
      ) : null}

      {!checked ? (
        <LummeoButton
          fullWidth
          disabled={!selected}
          onClick={checkAnswer}
        >
          Tekshirish
        </LummeoButton>
      ) : (
        <LummeoButton fullWidth onClick={nextQuestion}>
          {qIdx + 1 >= questions.length ? "Natijani ko‘rish" : "Keyingi savol"}
          <LummeoIcon name="arrowRight" className="size-4" />
        </LummeoButton>
      )}
    </LummeoCard>
  );
}
