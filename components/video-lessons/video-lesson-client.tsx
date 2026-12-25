"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  ArticleChip,
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { SpeakButton } from "@/components/audio/speak-button";
import { VoiceInputButton } from "@/components/search/voice-input";
import { speakGerman, stopAllAudio } from "@/lib/audio/speak";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import {
  findEnrichmentForLemma,
  searchUnifiedGermanWords,
} from "@/lib/search/german-search";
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
  type VideoProgressMap,
  type VideoTrackProgress,
} from "@/lib/hoeren/video-progress";
import { VideoCover } from "@/components/video-lessons/video-cover";
import type {
  HoerenLevel,
  HoerenTrack,
  HoerenVideo,
} from "@/lib/hoeren/tracks";
import type {
  SpeakingCheckResult,
  SpeakingInputChannel,
} from "@/lib/speaking/evaluator";

type PanelTab = "subtitr" | "sozlar" | "qoida" | "gapirish";
type StageMode = "video" | "dialog";
type CaptionMode = "both" | "de" | "off";
type PlaybackRate = 1 | 0.75 | 0.5;

const SPEED_OPTIONS: PlaybackRate[] = [1, 0.75, 0.5];
const CAPTION_CYCLE: Record<CaptionMode, CaptionMode> = {
  both: "de",
  de: "off",
  off: "both",
};
const CAPTION_LABEL: Record<CaptionMode, string> = {
  both: "DE + UZ",
  de: "DE",
  off: "O‘chiq",
};

export interface NextVideoTrackSummary {
  id: string;
  level: HoerenLevel;
  title_uz: string;
}

export interface LevelVideoTrackSummary {
  id: string;
  level: HoerenLevel;
  title_uz: string;
  subtitle_uz: string;
  duration_label: string;
  youtubeId?: string;
  videoCount: number;
  totalLines: number;
}

interface WordLookupInfo {
  id: string;
  displayWord: string;
  lemma: string;
  article: "der" | "die" | "das" | null;
  pos: string;
  cefr: string;
  translationUz: string;
  ipa?: string | null;
  plural?: string;
  exampleDe?: string;
  exampleUz?: string;
  loading?: boolean;
}

function parseArticleAndLemma(raw: string): {
  article: "der" | "die" | "das" | null;
  lemma: string;
} {
  const clean = raw.trim();
  const m = clean.match(/^(der|die|das)\s+(.+)$/i);
  if (m) {
    return {
      article: m[1].toLowerCase() as "der" | "die" | "das",
      lemma: m[2].trim(),
    };
  }
  return { article: null, lemma: clean };
}

function normalizeVocabPayload(
  trackId: string,
  level: HoerenLevel,
  v: { de: string; uz: string },
) {
  const { article, lemma } = parseArticleAndLemma(v.de);
  const slug = v.de
    .trim()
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

function cleanClickedToken(raw: string): string {
  return raw
    .replace(/^[\s"'„“«»()[\],.!?;:—–-]+|[\s"'„“«»()[\],.!?;:—–-]+$/g, "")
    .trim();
}

export function VideoLessonClient({
  track,
  nextTrack = null,
  levelTracks = [],
}: {
  track: HoerenTrack;
  nextTrack?: NextVideoTrackSummary | null;
  levelTracks?: LevelVideoTrackSummary[];
}) {
  const lines = useMemo(() => track.lines ?? [], [track.lines]);
  const hasVideos = Boolean(track.videos && track.videos.length > 0);

  const [stageMode, setStageMode] = useState<StageMode>(
    hasVideos ? "video" : "dialog",
  );
  const [panelTab, setPanelTab] = useState<PanelTab>("subtitr");
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [captionMode, setCaptionMode] = useState<CaptionMode>("both");
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const [isPlayingDialog, setIsPlayingDialog] = useState(false);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [wordPopover, setWordPopover] = useState<WordLookupInfo | null>(null);
  const [savedItems, setSavedItems] = useState<SavedSearchWord[]>([]);
  const [trackProgress, setTrackProgress] = useState<
    VideoTrackProgress | undefined
  >(undefined);
  const [levelProgress, setLevelProgress] = useState<VideoProgressMap>({});

  const linesContainerRef = useRef<HTMLDivElement>(null);
  const dialogAutoPlayRef = useRef(false);

  useEffect(() => {
    const syncProgress = () => {
      const map = loadVideoProgress();
      setTrackProgress(map[track.id]);
      setLevelProgress(map);
    };
    const syncWords = () => {
      setSavedItems(loadSavedSearchWords());
    };
    queueMicrotask(() => {
      syncProgress();
      syncWords();
    });
    window.addEventListener("lummeo:video-progress-updated", syncProgress);
    window.addEventListener("lummeo:saved-words-updated", syncWords);
    return () => {
      stopAllAudio();
      window.removeEventListener("lummeo:video-progress-updated", syncProgress);
      window.removeEventListener("lummeo:saved-words-updated", syncWords);
    };
  }, [track.id]);

  // Smooth auto-scroll in right Subtitr panel when active line changes
  useEffect(() => {
    if (panelTab !== "subtitr") return;
    const container = linesContainerRef.current;
    if (!container) return;
    const row = container.querySelector<HTMLElement>(
      `[data-video-line="${activeLineIdx}"]`,
    );
    row?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeLineIdx, panelTab]);

  const savedSet = useMemo(() => {
    const s = new Set<string>();
    for (const item of savedItems) {
      s.add(item.id);
      s.add(item.lemma.toLowerCase());
    }
    return s;
  }, [savedItems]);

  const handleMarkWatched = useCallback(() => {
    const updated = markVideoWatched(track.id);
    setTrackProgress(updated[track.id]);
  }, [track.id]);

  const playSingleLine = useCallback(
    (idx: number, rateOverride?: PlaybackRate) => {
      const target = lines[idx];
      if (!target) return;
      dialogAutoPlayRef.current = false;
      setIsPlayingDialog(false);
      setActiveLineIdx(idx);
      handleMarkWatched();
      speakGerman(target.de, {
        rate: rateOverride ?? playbackRate,
      });
    },
    [lines, playbackRate, handleMarkWatched],
  );

  const playDialogFrom = useCallback(
    (startIdx: number, rate: PlaybackRate) => {
      const playStep = (idx: number) => {
        const line = lines[idx];
        if (!line) {
          dialogAutoPlayRef.current = false;
          setIsPlayingDialog(false);
          return;
        }
        dialogAutoPlayRef.current = true;
        setIsPlayingDialog(true);
        setActiveLineIdx(idx);
        handleMarkWatched();

        speakGerman(line.de, {
          rate,
          onEnd: () => {
            if (!dialogAutoPlayRef.current) return;
            if (idx + 1 < lines.length) {
              playStep(idx + 1);
            } else {
              dialogAutoPlayRef.current = false;
              setIsPlayingDialog(false);
            }
          },
          onError: () => {
            dialogAutoPlayRef.current = false;
            setIsPlayingDialog(false);
          },
        });
      };

      playStep(startIdx);
    },
    [lines, handleMarkWatched],
  );

  const toggleDialogPlayback = useCallback(() => {
    if (isPlayingDialog) {
      dialogAutoPlayRef.current = false;
      setIsPlayingDialog(false);
      stopAllAudio();
      return;
    }
    setStageMode("dialog");
    playDialogFrom(activeLineIdx, playbackRate);
  }, [isPlayingDialog, activeLineIdx, playbackRate, playDialogFrom]);

  // Keyboard shortcuts for fast study (Space = play/pause, Left/Right = line nav, Esc = close modal/popover)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.closest('input, textarea, select, [contenteditable="true"]') ||
          (target.tagName === "BUTTON" && e.code === "Space"))
      ) {
        return;
      }
      if (e.key === "Escape") {
        if (wordPopover) setWordPopover(null);
        if (testModalOpen) setTestModalOpen(false);
        return;
      }
      if (testModalOpen) return;
      if (e.code === "Space" && stageMode === "dialog") {
        e.preventDefault();
        toggleDialogPlayback();
      } else if (e.key === "ArrowLeft" && lines.length > 0) {
        playSingleLine(Math.max(0, activeLineIdx - 1));
      } else if (e.key === "ArrowRight" && lines.length > 0) {
        playSingleLine(Math.min(lines.length - 1, activeLineIdx + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    wordPopover,
    testModalOpen,
    stageMode,
    toggleDialogPlayback,
    lines.length,
    activeLineIdx,
    playSingleLine,
  ]);

  async function inspectWord(rawToken: string) {
    const clean = cleanClickedToken(rawToken);
    if (!clean || clean.length < 2) return;

    // Pause continuous playback so the learner can study the word peacefully
    if (isPlayingDialog) {
      dialogAutoPlayRef.current = false;
      setIsPlayingDialog(false);
      stopAllAudio();
    }

    const lower = clean.toLowerCase();
    // 1. Check track curated vocab first
    const trackMatch = track.vocab.find((v) => {
      const normV = v.de.toLowerCase();
      return (
        normV === lower || normV.split(/\s+/).some((part) => part === lower)
      );
    });

    if (trackMatch) {
      const payload = normalizeVocabPayload(track.id, track.level, trackMatch);
      setWordPopover({
        id: payload.id,
        displayWord: trackMatch.de,
        lemma: payload.lemma,
        article: payload.article,
        pos: payload.pos,
        cefr: track.level,
        translationUz: trackMatch.uz,
      });
      return;
    }

    // 2. Check local enriched German dictionary
    const enrichment = findEnrichmentForLemma(clean);
    if (enrichment) {
      setWordPopover({
        id: `dict-${enrichment.lemma.toLowerCase()}`,
        displayWord: enrichment.article
          ? `${enrichment.article} ${enrichment.lemma}`
          : enrichment.lemma,
        lemma: enrichment.lemma,
        article: enrichment.article ?? null,
        pos: enrichment.pos,
        cefr: enrichment.cefr,
        translationUz: enrichment.uzbek,
        ipa: enrichment.ipa,
        plural: enrichment.plural,
        exampleDe: enrichment.examples[0]?.de,
        exampleUz: enrichment.examples[0]?.uz,
      });
      return;
    }

    const hits = searchUnifiedGermanWords(clean, "de", [], 1);
    const top = hits[0];
    if (top && top.lemma.toLowerCase().includes(lower)) {
      setWordPopover({
        id: top.id,
        displayWord: top.article ? `${top.article} ${top.lemma}` : top.lemma,
        lemma: top.lemma,
        article: top.article ?? null,
        pos: top.pos,
        cefr: top.cefr,
        translationUz: top.uzbek,
        ipa: top.enrichment?.ipa ?? null,
        plural: top.plural,
        exampleDe:
          top.enrichment?.examples[0]?.de ??
          top.catalogWord?.example_de ??
          undefined,
        exampleUz:
          top.enrichment?.examples[0]?.uz ??
          top.catalogWord?.example_uz ??
          undefined,
      });
      return;
    }

    // 3. Fall back to live dictionary API lookup
    const placeholderId = `video-word-${lower}`;
    setWordPopover({
      id: placeholderId,
      displayWord: clean,
      lemma: clean,
      article: null,
      pos: "word",
      cefr: track.level,
      translationUz: "Lug‘atdan qidirilmoqda...",
      loading: true,
    });

    try {
      const res = await fetch(
        `/api/words/lookup?q=${encodeURIComponent(clean)}`,
      );
      if (!res.ok) throw new Error("lookup_failed");
      const data = (await res.json()) as {
        word?: {
          id?: string;
          lemma?: string;
          article?: "der" | "die" | "das" | null;
          pos?: string;
          cefr?: string;
          translation_uz?: string;
          ipa?: string | null;
          plural?: string | null;
          example_de?: string | null;
          example_uz?: string | null;
        };
      };
      if (data.word?.translation_uz) {
        setWordPopover({
          id: data.word.id ?? placeholderId,
          displayWord: data.word.article
            ? `${data.word.article} ${data.word.lemma ?? clean}`
            : (data.word.lemma ?? clean),
          lemma: data.word.lemma ?? clean,
          article: data.word.article ?? null,
          pos: data.word.pos ?? "word",
          cefr: data.word.cefr ?? track.level,
          translationUz: data.word.translation_uz,
          ipa: data.word.ipa ?? null,
          plural: data.word.plural ?? undefined,
          exampleDe: data.word.example_de ?? undefined,
          exampleUz: data.word.example_uz ?? undefined,
        });
      } else {
        setWordPopover({
          id: placeholderId,
          displayWord: clean,
          lemma: clean,
          article: null,
          pos: "word",
          cefr: track.level,
          translationUz: "Qidirish bo‘limidan batafsil ko‘ring",
        });
      }
    } catch {
      setWordPopover({
        id: placeholderId,
        displayWord: clean,
        lemma: clean,
        article: null,
        pos: "word",
        cefr: track.level,
        translationUz: "Qidirish bo‘limidan batafsil ko‘ring",
      });
    }
  }

  async function shareLesson() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: track.title_uz, url });
      } else {
        await navigator.clipboard?.writeText(url);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // ignore user cancel
    }
  }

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

  const activeLine = lines[activeLineIdx];

  return (
    <Shell>
      <div className="mx-auto max-w-[1380px] space-y-5 pb-24 md:pb-12">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/video"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3.5 text-xs font-extrabold text-[var(--lm-ink)] transition hover:border-[var(--lm-primary)]"
          >
            <LummeoIcon name="arrowLeft" className="size-3.5" />
            Video darslar
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {lessonCompleted ? (
              <Badge tone="success">
                <LummeoIcon name="check" className="size-3" />
                Yakunlangan
              </Badge>
            ) : null}
            <button
              type="button"
              onClick={() => void shareLesson()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] transition hover:border-[var(--lm-primary)] hover:text-[var(--lm-ink)] cursor-pointer"
            >
              <LummeoIcon name="share" className="size-3.5" />
              {copiedLink ? "Havola nusxalandi" : "Ulashish"}
            </button>
            <LummeoButton
              size="sm"
              variant="amber"
              onClick={() => setTestModalOpen(true)}
            >
              <LummeoIcon name="target" className="size-4" />
              Test ({track.questions.length})
            </LummeoButton>
          </div>
        </div>

        {/* Kitsugo-inspired Split Screen Studio (Left Cinema + Right Interactive Panel) */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* LEFT: VIDEO / DIALOG CINEMA STAGE + LESSON DETAILS */}
          <div className="min-w-0 flex-1 space-y-4">
            {/* Stage Mode Switcher when YouTube videos exist */}
            {hasVideos ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="O‘rganish rejimi"
                  className="inline-flex rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageMode === "video"}
                    onClick={() => {
                      dialogAutoPlayRef.current = false;
                      setIsPlayingDialog(false);
                      stopAllAudio();
                      setStageMode("video");
                    }}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition cursor-pointer ${
                      stageMode === "video"
                        ? "bg-[var(--lm-primary)] text-white shadow-xs"
                        : "text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                    }`}
                  >
                    <LummeoIcon name="play" className="size-3.5" />
                    Rasmiy Video
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageMode === "dialog"}
                    onClick={() => setStageMode("dialog")}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition cursor-pointer ${
                      stageMode === "dialog"
                        ? "bg-[var(--lm-primary)] text-white shadow-xs"
                        : "text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                    }`}
                  >
                    <LummeoIcon name="headphones" className="size-3.5" />
                    Interaktiv Dialog
                  </button>
                </div>

                <span className="text-[11px] font-bold text-[var(--lm-ink-muted)]">
                  Subtitr so‘zini bosing — tarjima va artikl chiqadi
                </span>
              </div>
            ) : null}

            {/* MAIN STAGE */}
            {stageMode === "video" && hasVideos && track.videos ? (
              <VideoSection
                videos={track.videos}
                onStartPlay={handleMarkWatched}
              />
            ) : (
              <DialogCinemaStage
                track={track}
                lines={lines}
                activeLineIdx={activeLineIdx}
                captionMode={captionMode}
                playbackRate={playbackRate}
                isPlaying={isPlayingDialog}
                wordPopover={wordPopover}
                savedSet={savedSet}
                onTogglePlay={toggleDialogPlayback}
                onSelectLine={(idx) => playSingleLine(idx)}
                onCycleCaption={() => setCaptionMode((c) => CAPTION_CYCLE[c])}
                onCycleSpeed={() => {
                  const next =
                    SPEED_OPTIONS[
                      (SPEED_OPTIONS.indexOf(playbackRate) + 1) %
                        SPEED_OPTIONS.length
                    ];
                  setPlaybackRate(next);
                }}
                onSlowReplay={() => playSingleLine(activeLineIdx, 0.75)}
                onInspectWord={(tok) => void inspectWord(tok)}
                onClosePopover={() => setWordPopover(null)}
                onToggleSavePopover={(info) => {
                  const res = toggleSavedSearchWord({
                    id: info.id,
                    lemma: info.lemma,
                    article: info.article,
                    pos: info.pos,
                    cefr: info.cefr,
                    translationUz: info.translationUz,
                    ipa: info.ipa ?? null,
                  });
                  setSavedItems(res.items);
                }}
              />
            )}

            {/* Word Study Popover also reachable when watching YouTube video & tapping subtitle words */}
            {stageMode === "video" && wordPopover ? (
              <WordStudyPopoverCard
                info={wordPopover}
                isSaved={
                  savedSet.has(wordPopover.id) ||
                  savedSet.has(wordPopover.lemma.toLowerCase())
                }
                onClose={() => setWordPopover(null)}
                onToggleSave={() => {
                  const res = toggleSavedSearchWord({
                    id: wordPopover.id,
                    lemma: wordPopover.lemma,
                    article: wordPopover.article,
                    pos: wordPopover.pos,
                    cefr: wordPopover.cefr,
                    translationUz: wordPopover.translationUz,
                    ipa: wordPopover.ipa ?? null,
                  });
                  setSavedItems(res.items);
                }}
              />
            ) : null}

            {/* Title, Meta & Teacher Pronunciation Tip */}
            <LummeoCard padding="md" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="indigo">{track.level}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--lm-ink-muted)] tabular-nums">
                      <LummeoIcon name="clock" className="size-3.5" />
                      {track.duration_label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--lm-ink-muted)] tabular-nums">
                      <LummeoIcon name="headphones" className="size-3.5" />
                      {lines.length} gap · {track.vocab.length} kalit so‘z
                    </span>
                  </div>
                  <h1 className="font-display text-xl font-black text-[var(--lm-ink)] sm:text-2xl">
                    {track.title_uz}
                  </h1>
                  <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                    {track.subtitle_uz}
                  </p>
                </div>

                {activeLine ? (
                  <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 px-3 py-2 sm:w-auto sm:justify-start">
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        Butun matn
                      </p>
                      <p className="text-xs font-bold text-[var(--lm-ink)]">
                        {playbackRate}x tezlik
                      </p>
                    </div>
                    <SpeakButton
                      text={track.transcript_de}
                      rate={playbackRate}
                      label="Butun matnni tinglash"
                      onTriggered={handleMarkWatched}
                    />
                  </div>
                ) : null}
              </div>

              {track.pronunciationTipUz ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)]/50 px-3.5 py-2.5">
                  <LummeoIcon
                    name="lightbulb"
                    className="mt-0.5 size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                  <div className="min-w-0 text-xs leading-5 text-[var(--lm-ink)]">
                    <span className="font-extrabold text-[var(--lm-primary)]">
                      Talaffuz siri:{" "}
                    </span>
                    <span className="text-[var(--lm-ink-secondary)]">
                      {track.pronunciationTipUz}
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Progress Strip */}
              <div className="space-y-2 border-t border-[var(--lm-border)] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[var(--lm-ink)]">
                    Dars o‘zlashtirish jarayoni
                  </span>
                  <span className="text-[var(--lm-ink-secondary)] tabular-nums">
                    {overallStepPct}% · Gapirish {practicedLines.length}/
                    {lines.length}
                    {trackProgress?.quizBestPct !== null &&
                    trackProgress?.quizBestPct !== undefined
                      ? ` · Test ${trackProgress.quizBestPct}%`
                      : ""}
                  </span>
                </div>
                <ProgressBar
                  value={overallStepPct}
                  tone={lessonCompleted ? "success" : "primary"}
                  label="Video dars jarayoni"
                  className="h-2"
                />
              </div>
            </LummeoCard>
          </div>

          {/* RIGHT: STICKY INTERACTIVE SIDE PANEL (Subtitr / So‘zlar / Qoida / Gapirish) */}
          <aside
            aria-label="Video dars paneli"
            className="flex w-full shrink-0 flex-col overflow-hidden rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] shadow-[var(--lm-shadow-card)] lg:sticky lg:top-20 lg:max-h-[min(740px,calc(100dvh-110px))] lg:w-[430px]"
          >
            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Dars bo‘limlari"
              className="grid grid-cols-4 border-b border-[var(--lm-border)] bg-[var(--lm-surface)]"
            >
              {(
                [
                  { id: "subtitr", label: "Subtitr" },
                  { id: "sozlar", label: `So‘zlar · ${track.vocab.length}` },
                  { id: "qoida", label: "Qoida" },
                  { id: "gapirish", label: "Gapirish" },
                ] as const
              ).map((t) => {
                const selected = panelTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setPanelTab(t.id)}
                    className={`min-h-12 border-b-2 px-2 text-xs font-extrabold transition cursor-pointer ${
                      selected
                        ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]/50 text-[var(--lm-primary)]"
                        : "border-transparent text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
              {panelTab === "subtitr" && (
                <div ref={linesContainerRef} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <span className="text-[11px] font-bold text-[var(--lm-ink-muted)]">
                      So‘zni bosing — ma’nosi va artikli chiqadi
                    </span>
                    <button
                      type="button"
                      onClick={() => setCaptionMode((c) => CAPTION_CYCLE[c])}
                      className="rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer"
                    >
                      {CAPTION_LABEL[captionMode]}
                    </button>
                  </div>

                  {lines.map((line, idx) => {
                    const isActive = idx === activeLineIdx;
                    const isPracticed = practicedLines.includes(idx);
                    return (
                      <div
                        key={idx}
                        data-video-line={idx}
                        className={`rounded-2xl border p-3 transition ${
                          isActive
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]/45 shadow-xs"
                            : "border-[var(--lm-border)] bg-[var(--lm-surface)] hover:border-[var(--lm-primary)]/40"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => playSingleLine(idx)}
                            aria-label={`${idx + 1}-gapni tinglash`}
                            className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg text-[11px] font-black transition cursor-pointer ${
                              isActive
                                ? "bg-[var(--lm-primary)] text-white"
                                : isPracticed
                                  ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                  : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)] hover:text-[var(--lm-primary)]"
                            }`}
                          >
                            {isPracticed && !isActive ? (
                              <LummeoIcon name="check" className="size-3.5" />
                            ) : (
                              idx + 1
                            )}
                          </button>

                          <div className="min-w-0 flex-1 space-y-1">
                            <p
                              lang="de"
                              className="flex flex-wrap gap-x-1 gap-y-0.5 text-sm font-bold leading-6 text-[var(--lm-ink)]"
                            >
                              {line.de.split(/\s+/).map((tok, tIdx) => (
                                <button
                                  key={`${idx}-${tIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setActiveLineIdx(idx);
                                    void inspectWord(tok);
                                  }}
                                  className="min-h-0 rounded px-0.5 text-left underline decoration-dotted decoration-[var(--lm-primary)]/40 underline-offset-4 hover:bg-[var(--lm-primary-soft)] hover:text-[var(--lm-primary)] cursor-pointer"
                                >
                                  {tok}
                                </button>
                              ))}
                            </p>
                            {captionMode !== "de" && captionMode !== "off" ? (
                              <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                                {line.uz}
                              </p>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={() => playSingleLine(idx)}
                            aria-label="Gapni eshitish"
                            className="grid size-9 min-h-[36px] shrink-0 place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer"
                          >
                            <LummeoIcon name="volume" className="size-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {panelTab === "sozlar" && (
                <SozlarTab
                  track={track}
                  savedSet={savedSet}
                  onWordsChanged={setSavedItems}
                />
              )}

              {panelTab === "qoida" && <QoidaTab track={track} />}

              {panelTab === "gapirish" && (
                <GapirishTab
                  trackId={track.id}
                  level={track.level}
                  lines={lines}
                  lineIndex={activeLineIdx}
                  onLineIndexChange={setActiveLineIdx}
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
            </div>

            {/* Pinned Panel Action Footer */}
            {panelTab !== "gapirish" ? (
              <div className="flex items-center gap-2 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/55 p-3">
                <LummeoButton
                  fullWidth
                  size="sm"
                  onClick={() => setPanelTab("gapirish")}
                >
                  <LummeoIcon name="mic" className="size-4" />
                  Shu gapni ayting
                </LummeoButton>
                <button
                  type="button"
                  onClick={() => playSingleLine(activeLineIdx, 0.75)}
                  aria-label="0.75x tezlikda sekin takrorlash"
                  title="0.75x sekin eshitish"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
                >
                  <LummeoIcon name="slow" className="size-4" />
                  0.75x
                </button>
              </div>
            ) : null}
          </aside>
        </div>

        {/* Shu daraja bo'yicha boshqa video darslar */}
        {levelTracks.length > 0 ? (
          <section className="space-y-3">
            <h2 className="font-display text-sm font-extrabold text-[var(--lm-ink)]">
              {track.level} darajasidagi boshqa video darslar
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {levelTracks.map((lt) => {
                const entry = levelProgress[lt.id];
                const done = isVideoLessonCompleted(entry, lt.totalLines);
                return (
                  <Link
                    key={lt.id}
                    href={`/video/${lt.id}`}
                    aria-label={`${lt.title_uz} darsini ochish`}
                    className="group block overflow-hidden rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] transition hover:border-[var(--lm-primary)]/50 hover:shadow-[var(--lm-glow-primary)]"
                  >
                    <VideoCover
                      trackId={lt.id}
                      level={lt.level}
                      titleDe={lt.title_uz}
                      durationLabel={lt.duration_label}
                      youtubeId={lt.youtubeId}
                      videoCount={lt.videoCount}
                      completed={done}
                    />
                    <div className="space-y-0.5 p-3">
                      <p className="line-clamp-1 text-xs font-extrabold text-[var(--lm-ink)]">
                        {lt.title_uz}
                      </p>
                      <p className="line-clamp-1 text-[11px] text-[var(--lm-ink-secondary)]">
                        {lt.subtitle_uz}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Bottom Next Lesson / Hoeren Strip */}
        <LummeoCard
          padding="sm"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-xs text-[var(--lm-ink-secondary)]">
            {nextTrack
              ? `Keyingi video dars: ${nextTrack.title_uz}`
              : "Barcha video darslar ro‘yxati yoki Hören testlariga o‘ting."}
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

        {/* Kitsugo-style Interactive Video Quiz Modal */}
        {testModalOpen ? (
          <VideoTestModal
            track={track}
            nextTrack={nextTrack}
            onClose={() => setTestModalOpen(false)}
            onPlayLine={(idx) => playSingleLine(idx, 0.75)}
            onCompleted={(pct) => {
              const updated = recordVideoQuizResult(track.id, pct);
              setTrackProgress(updated[track.id]);
            }}
          />
        ) : null}
      </div>
    </Shell>
  );
}

/**
 * Click-to-load YouTube embed: shows the real video's public thumbnail
 * first and only mounts the iframe once the learner taps play.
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
        <div className="space-y-1">
          <span className="px-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
            Video qismi
          </span>
          <div className="flex flex-wrap gap-1.5">
            {videos.map((v, i) => (
              <button
                key={v.youtubeId ?? v.videoUrl ?? i}
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={`min-h-9 rounded-lg border px-2.5 text-[11px] font-bold transition cursor-pointer ${
                  i === index
                    ? "border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
                }`}
              >
                {v.videoUrl ? "O‘zbekcha video" : i === 0 ? "1. Qisqa qism" : "2. To‘liq video"}
              </button>
            ))}
          </div>
        </div>
      )}
      <VideoEmbed
        key={active.youtubeId ?? active.videoUrl}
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
  const [imgFailed, setImgFailed] = useState(false);

  if (video.videoUrl) {
    return (
      <div className="overflow-hidden rounded-[22px] border border-[var(--lm-border)] bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] shadow-md">
        <div className="relative aspect-video w-full">
          <video
            controls
            preload="metadata"
            poster={video.posterUrl}
            src={video.videoUrl}
            title={video.title_de}
            onPlay={onStartPlay}
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--lm-border)] bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] shadow-md">
      <div className="relative aspect-video w-full">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title_de}
            className="absolute inset-0 h-full w-full"
            referrerPolicy="strict-origin-when-cross-origin"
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
            {!imgFailed ? (
              // eslint-disable-next-line @next/next/no-img-element -- external YouTube thumbnail CDN with gradient fallback
              <img
                src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                alt=""
                onError={() => setImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                loading="lazy"
              />
            ) : null}
            <span className="absolute inset-0 bg-gradient-to-t from-[#0D0A24]/85 via-black/20 to-[#0D0A24]/30 transition-colors group-hover:via-black/35" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full border border-white/40 bg-white/95 shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-110">
                <LummeoIcon
                  name="play"
                  className="size-7 translate-x-0.5 text-[var(--lm-primary)]"
                />
              </span>
            </span>
            <span className="absolute inset-x-4 bottom-3 text-left text-xs font-bold text-white/90 line-clamp-1 drop-shadow-sm">
              {video.title_de}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function DialogCinemaStage({
  track,
  lines,
  activeLineIdx,
  captionMode,
  playbackRate,
  isPlaying,
  wordPopover,
  savedSet,
  onTogglePlay,
  onSelectLine,
  onCycleCaption,
  onCycleSpeed,
  onSlowReplay,
  onInspectWord,
  onClosePopover,
  onToggleSavePopover,
}: {
  track: HoerenTrack;
  lines: { de: string; uz: string }[];
  activeLineIdx: number;
  captionMode: CaptionMode;
  playbackRate: PlaybackRate;
  isPlaying: boolean;
  wordPopover: WordLookupInfo | null;
  savedSet: Set<string>;
  onTogglePlay: () => void;
  onSelectLine: (idx: number) => void;
  onCycleCaption: () => void;
  onCycleSpeed: () => void;
  onSlowReplay: () => void;
  onInspectWord: (token: string) => void;
  onClosePopover: () => void;
  onToggleSavePopover: (info: WordLookupInfo) => void;
}) {
  const active = lines[activeLineIdx];
  const progressPct =
    lines.length > 0
      ? Math.round(((activeLineIdx + 1) / lines.length) * 100)
      : 0;

  return (
    <div className="relative overflow-hidden rounded-[22px] border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] text-white shadow-lg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-[#F59E0B]/20 blur-3xl"
      />
      <div className="relative flex min-h-[270px] flex-col justify-between p-4 sm:aspect-video sm:p-6">
        {/* Stage Top Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-extrabold text-[#FFE29A]">
            <LummeoIcon name="headphones" className="size-3.5" />
            {track.level} · Interaktiv dialog
          </span>
          <span className="rounded-full bg-black/35 px-2.5 py-1 font-mono text-[11px] font-bold text-white/90 tabular-nums">
            {activeLineIdx + 1} / {lines.length}
          </span>
        </div>

        {/* Center Subtitle Karaoke Stage */}
        {active && captionMode !== "off" ? (
          <div className="my-auto flex flex-col items-center gap-2.5 py-4 text-center">
            <div
              lang="de"
              className="flex flex-wrap justify-center gap-x-1.5 gap-y-1 font-display text-lg font-extrabold leading-snug text-white sm:text-2xl"
            >
              {active.de.split(/\s+/).map((tok, i) => (
                <button
                  key={`${activeLineIdx}-${i}`}
                  type="button"
                  onClick={() => onInspectWord(tok)}
                  className="min-h-0 rounded-lg px-1.5 py-0.5 transition hover:bg-white/20 hover:text-[#FFE29A] cursor-pointer"
                >
                  {tok}
                </button>
              ))}
            </div>
            {captionMode === "both" ? (
              <p className="max-w-xl text-xs font-semibold leading-5 text-white/85 sm:text-sm">
                {active.uz}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="my-auto py-6 text-center">
            <p className="text-sm font-bold text-white/80">
              Subtitr yashirilgan — tinglab tushunish mashqi
            </p>
          </div>
        )}

        {/* Word Study Popover inside Cinema Stage */}
        {wordPopover ? (
          <div className="mb-3">
            <WordStudyPopoverCard
              info={wordPopover}
              isSaved={
                savedSet.has(wordPopover.id) ||
                savedSet.has(wordPopover.lemma.toLowerCase())
              }
              onClose={onClosePopover}
              onToggleSave={() => onToggleSavePopover(wordPopover)}
            />
          </div>
        ) : null}

        {/* Bottom Cinema Controls */}
        <div className="space-y-2.5">
          {/* Sentence Segment Scrubber */}
          <div
            role="group"
            aria-label="Gaplar bo‘yicha o‘tish"
            className="flex gap-1"
          >
            {lines.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`${idx + 1}-gapga o‘tish`}
                onClick={() => onSelectLine(idx)}
                className={`h-2 min-h-[8px] flex-1 rounded-full transition cursor-pointer ${
                  idx < activeLineIdx
                    ? "bg-[#F59E0B]"
                    : idx === activeLineIdx
                      ? "bg-[#FFE29A]"
                      : "bg-white/25 hover:bg-white/45"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={
                  isPlaying ? "Dialogni pauza qilish" : "Dialogni boshlash"
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 text-xs font-extrabold text-[#171449] shadow-sm transition hover:bg-[#FFE29A] cursor-pointer"
              >
                <LummeoIcon
                  name={isPlaying ? "stop" : "play"}
                  className="size-4"
                />
                {isPlaying ? "To‘xtatish" : "Tinglash"}
              </button>
              <button
                type="button"
                onClick={onSlowReplay}
                aria-label="Shu gapni 0.75x tezlikda qayta tinglash"
                className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
              >
                <LummeoIcon name="refresh" className="size-3.5" />
                0.75x
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onCycleCaption}
                className="min-h-9 rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white hover:bg-white/20 cursor-pointer"
              >
                Subtitr: {CAPTION_LABEL[captionMode]}
              </button>
              <button
                type="button"
                onClick={onCycleSpeed}
                aria-label={`Tezlik ${playbackRate}x`}
                className="min-h-9 rounded-xl border border-white/20 bg-white/10 px-2.5 font-mono text-[11px] font-bold text-[#FFE29A] hover:bg-white/20 cursor-pointer"
              >
                {playbackRate}x
              </button>
              <span className="hidden sm:inline font-mono text-[11px] text-white/75 tabular-nums">
                {progressPct}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WordStudyPopoverCard({
  info,
  isSaved,
  onClose,
  onToggleSave,
}: {
  info: WordLookupInfo;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
}) {
  return (
    <div
      role="region"
      aria-label={`${info.displayWord} tarjimasi`}
      className="rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] p-4 text-[var(--lm-ink)] shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {info.article ? (
              <ArticleChip article={info.article} size="sm" />
            ) : null}
            <p lang="de" className="font-display text-lg font-extrabold">
              {info.lemma}
            </p>
            <Badge tone="indigo">{info.cefr}</Badge>
            {info.ipa ? (
              <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
                {info.ipa}
              </span>
            ) : null}
          </div>
          <p className="text-sm font-bold text-[var(--lm-primary)]">
            {info.loading ? "Yuklanmoqda..." : info.translationUz}
          </p>
          {info.plural ? (
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              Ko‘plik:{" "}
              <span lang="de" className="font-bold">
                {info.plural}
              </span>
            </p>
          ) : null}
          {info.exampleDe ? (
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              Misol:{" "}
              <span lang="de" className="font-semibold">
                {info.exampleDe}
              </span>
              {info.exampleUz ? ` — ${info.exampleUz}` : ""}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="grid size-9 shrink-0 place-items-center rounded-xl text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
        >
          <LummeoIcon name="close" className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SpeakButton
          text={info.displayWord}
          rate={0.8}
          label={`${info.displayWord} talaffuzini tinglash`}
          className="h-10 w-10"
        />
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition cursor-pointer ${
            isSaved
              ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
              : "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white hover:bg-[var(--lm-primary-hover)]"
          }`}
        >
          <LummeoIcon name={isSaved ? "check" : "plus"} className="size-3.5" />
          {isSaved ? "So‘zlarimda saqlangan" : "So‘zlarimga saqlash"}
        </button>
        <Link
          href={`/search?q=${encodeURIComponent(info.lemma)}`}
          className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--lm-border)] px-3 text-xs font-bold text-[var(--lm-primary)] hover:border-[var(--lm-primary)]"
        >
          Lug‘atda ko‘rish
          <LummeoIcon name="arrowRight" className="size-3" />
        </Link>
      </div>
    </div>
  );
}

function SozlarTab({
  track,
  savedSet,
  onWordsChanged,
}: {
  track: HoerenTrack;
  savedSet: Set<string>;
  onWordsChanged: (items: SavedSearchWord[]) => void;
}) {
  const [bulkStatus, setBulkStatus] = useState<string | null>(null);

  function handleSaveAll() {
    let addedCount = 0;
    for (const v of track.vocab) {
      const payload = normalizeVocabPayload(track.id, track.level, v);
      const res = saveSearchWord(payload);
      if (res.added) addedCount += 1;
    }
    onWordsChanged(loadSavedSearchWords());
    setBulkStatus(
      addedCount > 0
        ? `${addedCount} ta so‘z «So‘zlarim» ro‘yxatiga qo‘shildi`
        : "Barcha so‘zlar allaqachon «So‘zlarim»da saqlangan",
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[var(--lm-ink-secondary)]">
          Muhim so‘zlarni kartochkalarga saqlang
        </p>
        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] px-3 text-xs font-extrabold text-[var(--lm-primary)] transition hover:bg-[var(--lm-primary)] hover:text-white cursor-pointer"
        >
          <LummeoIcon name="plus" className="size-3.5" />
          Hammasini saqlash
        </button>
      </div>

      {bulkStatus ? <Toast tone="success" title={bulkStatus} /> : null}

      <div className="space-y-2">
        {track.vocab.map((v) => {
          const payload = normalizeVocabPayload(track.id, track.level, v);
          const isSaved =
            savedSet.has(payload.id) ||
            savedSet.has(payload.lemma.toLowerCase());
          return (
            <div
              key={v.de}
              className="flex items-center justify-between gap-2.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/55 p-3"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {payload.article ? (
                    <ArticleChip article={payload.article} size="sm" />
                  ) : null}
                  <p
                    lang="de"
                    className="text-sm font-extrabold text-[var(--lm-ink)]"
                  >
                    {payload.lemma}
                  </p>
                </div>
                <p className="text-xs text-[var(--lm-ink-secondary)]">{v.uz}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <SpeakButton
                  text={v.de}
                  rate={0.85}
                  label={`${v.de} so‘zini tinglash`}
                  className="h-9 w-9"
                />
                <button
                  type="button"
                  aria-pressed={isSaved}
                  aria-label={isSaved ? "Saqlangan" : "So‘zlarimga saqlash"}
                  onClick={() => {
                    const res = toggleSavedSearchWord(payload);
                    onWordsChanged(res.items);
                  }}
                  className={`grid size-9 min-h-[36px] place-items-center rounded-xl border transition cursor-pointer ${
                    isSaved
                      ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                      : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                  }`}
                >
                  <LummeoIcon
                    name={isSaved ? "check" : "plus"}
                    className="size-4"
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Link
        href="/words"
        className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--lm-border)] text-xs font-extrabold text-[var(--lm-primary)] hover:border-[var(--lm-primary)]"
      >
        «So‘zlarim»da kartochkalar bilan takrorlash
        <LummeoIcon name="arrowRight" className="size-3.5" />
      </Link>
    </div>
  );
}

function QoidaTab({ track }: { track: HoerenTrack }) {
  const notes = track.grammarNotes ?? [];
  return (
    <div className="space-y-3">
      {notes.map((note, idx) => (
        <div
          key={idx}
          className="space-y-1.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/55 p-3.5"
        >
          <span className="inline-block rounded-lg bg-[var(--lm-primary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--lm-primary)]">
            {note.patternDe}
          </span>
          <h2 className="text-sm font-extrabold text-[var(--lm-ink)]">
            {note.titleUz}
          </h2>
          <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
            {note.explanationUz}
          </p>
        </div>
      ))}

      {track.pronunciationTipUz ? (
        <div className="space-y-1 rounded-2xl border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)]/50 p-3.5">
          <p className="text-xs font-extrabold text-[var(--lm-amber-edge)]">
            Talaffuz va urg‘u maslahati
          </p>
          <p className="text-xs leading-5 text-[var(--lm-ink)]">
            {track.pronunciationTipUz}
          </p>
        </div>
      ) : null}

      <Link
        href="/tutor"
        className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-xs font-extrabold text-[var(--lm-primary)] hover:border-[var(--lm-primary)]"
      >
        <LummeoIcon name="sparkles" className="size-3.5" />
        AI Repetitorda batafsil so‘rash
        <LummeoIcon name="arrowRight" className="size-3.5" />
      </Link>
    </div>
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
  const [inputChannel, setInputChannel] =
    useState<SpeakingInputChannel>("text");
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
      <p className="p-4 text-sm text-[var(--lm-ink-secondary)]">
        Bu dars uchun gapirish mashqi hali tayyorlanmagan.
      </p>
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
    <div className="space-y-3.5">
      {/* Line Pills + Slow Shadowing */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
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

        <SpeakButton
          text={activeLine.de}
          rate={0.75}
          label="Namunani 0.75x sekin eshitish"
          className="h-9 w-9"
        />
      </div>

      <div className="rounded-2xl bg-[var(--lm-surface-muted)] p-3.5">
        <p className="text-[11px] font-black uppercase tracking-wider text-[var(--lm-ink-muted)]">
          Gap {safeIdx + 1} / {lines.length} · Takrorlang
        </p>
        <p lang="de" className="mt-1 text-sm font-bold text-[var(--lm-ink)]">
          “{activeLine.de}”
        </p>
        <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
          {activeLine.uz}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <VoiceInputButton
          locale="de-DE"
          label="Ovozli kiritish"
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
        <audio src={audioUrl} controls className="h-9 w-full" />
      ) : null}

      <Textarea
        label="Gapirgan yoki yozgan javobingiz"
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
        placeholder="Mikrofon bilan ayting yoki bu yerga nemischa yozing..."
      />

      {micMsg && (
        <Toast tone="warning" title="Mikrofon holati" description={micMsg} />
      )}
      {error && <Toast tone="error" title={error} />}

      <LummeoButton
        fullWidth
        size="sm"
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
                className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${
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
          <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-[var(--lm-ink-secondary)]">
            {result.tipsUz.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex gap-2">
        <LummeoButton
          variant="secondary"
          size="sm"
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
          size="sm"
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
    </div>
  );
}

function VideoTestModal({
  track,
  nextTrack,
  onClose,
  onPlayLine,
  onCompleted,
}: {
  track: HoerenTrack;
  nextTrack: NextVideoTrackSummary | null;
  onClose: () => void;
  onPlayLine: (lineIdx: number) => void;
  onCompleted: (pct: number) => void;
}) {
  const questions = track.questions;
  const lines = track.lines ?? [];
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const awardedQuizRef = useRef(false);

  const q = questions[qIdx];
  const contextLineIdx =
    lines.length > 0 ? Math.min(qIdx, lines.length - 1) : -1;
  const isCorrect = checked && selected === q?.correct_answer;

  function restart() {
    setQIdx(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  function checkAnswer() {
    if (!selected || checked || !q) return;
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
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Video bo‘yicha test"
      onClick={onClose}
    >
      <div
        className="max-h-[min(88dvh,calc(100dvh-24px))] w-full max-w-lg space-y-4 overflow-y-auto rounded-[26px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 text-[var(--lm-ink)] shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <Badge tone="indigo">VIDEO BO‘YICHA TEST · {track.level}</Badge>
          <button
            type="button"
            aria-label="Yopish"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-xl text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
          >
            <LummeoIcon name="close" className="size-5" />
          </button>
        </div>

        {finished ? (
          <div className="space-y-4 py-3 text-center">
            <h2 className="font-display text-3xl font-black tabular-nums">
              {Math.round((score / questions.length) * 100)}% ({score}/
              {questions.length})
            </h2>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              {score === questions.length
                ? "Ajoyib! Barcha savollarga aniq javob berdingiz."
                : "Xato qilgan joylaringizni subtitr va qoidalardan qayta ko‘ring."}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <LummeoButton variant="secondary" onClick={restart}>
                <LummeoIcon name="refresh" className="size-4" />
                Qayta ishlash
              </LummeoButton>
              {nextTrack ? (
                <Link
                  href={`/video/${nextTrack.id}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[18px] bg-[var(--lm-primary)] px-5 text-sm font-bold text-[var(--lm-on-primary)] hover:bg-[var(--lm-primary-hover)]"
                >
                  Keyingi dars ({nextTrack.level})
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
              ) : (
                <LummeoButton onClick={onClose}>Darsga qaytish</LummeoButton>
              )}
            </div>
          </div>
        ) : q ? (
          <>
            <div className="flex gap-1.5">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < qIdx
                      ? "bg-[var(--lm-primary)]"
                      : i === qIdx
                        ? "bg-[var(--lm-primary)]/50"
                        : "bg-[var(--lm-border)]"
                  }`}
                />
              ))}
            </div>

            <h2 className="font-display text-lg font-extrabold leading-snug">
              {q.prompt_uz}
            </h2>

            {contextLineIdx >= 0 && lines[contextLineIdx] ? (
              <button
                type="button"
                onClick={() => onPlayLine(contextLineIdx)}
                className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 px-3.5 py-2.5 text-left hover:border-[var(--lm-primary)] cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--lm-primary)]">
                  ▶ Tegishli gapni 0.75x tezlikda eshitish
                </span>
                <LummeoIcon
                  name="volume"
                  className="size-4 shrink-0 text-[var(--lm-primary)]"
                />
              </button>
            ) : null}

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
                    ? "border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)]"
                    : "border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)]"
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
                {qIdx + 1 >= questions.length
                  ? "Natijani ko‘rish"
                  : "Keyingi savol"}
                <LummeoIcon name="arrowRight" className="size-4" />
              </LummeoButton>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
