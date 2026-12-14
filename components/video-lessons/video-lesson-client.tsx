"use client";

import { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  SegmentedControl,
  Toast,
} from "@/components/lummeo";
import { SpeakButton } from "@/components/audio/speak-button";
import { VoiceInputButton } from "@/components/search/voice-input";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import type { HoerenTrack, HoerenVideo } from "@/lib/hoeren/tracks";
import type { SpeakingCheckResult } from "@/lib/speaking/evaluator";

type Tab = "subtitr" | "sozlar" | "gapirish";

const TABS: { value: Tab; label: string }[] = [
  { value: "subtitr", label: "Subtitr" },
  { value: "sozlar", label: "So'zlar" },
  { value: "gapirish", label: "Gapirish" },
];

export function VideoLessonClient({ track }: { track: HoerenTrack }) {
  const [tab, setTab] = useState<Tab>("subtitr");
  const lines = track.lines ?? [];

  return (
    <Shell>
      <div className="mx-auto max-w-2xl space-y-5 pb-12">
        <Link
          href="/video"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
        >
          <LummeoIcon name="arrowLeft" className="size-3.5" />
          Video darslar
        </Link>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{track.level}</Badge>
            <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
              🎧 {track.duration_label} ·{" "}
              {lines.length || track.questions.length} gap
            </span>
          </div>
          <h1 className="mt-2 font-display text-xl font-black text-[var(--lm-ink)] sm:text-2xl">
            {track.title_uz}
          </h1>
          <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
            {track.subtitle_uz}
          </p>
        </div>

        {track.videos && track.videos.length > 0 ? (
          <VideoSection videos={track.videos} />
        ) : (
          <LummeoCard
            padding="sm"
            className="flex items-center gap-2.5 bg-[var(--lm-surface-muted)]"
          >
            <LummeoIcon
              name="clock"
              className="size-4 shrink-0 text-[var(--lm-ink-muted)]"
            />
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              Bu daraja uchun rasmiy video hali qo‘shilmagan — quyidagi matn va
              audio bilan davom eting.
            </p>
          </LummeoCard>
        )}

        <LummeoCard
          padding="sm"
          className="flex items-center justify-between gap-3"
        >
          <span className="text-sm font-bold text-[var(--lm-ink)]">
            Butun matnni tinglash
          </span>
          <SpeakButton
            text={track.transcript_de}
            label="Butun matnni tinglash"
          />
        </LummeoCard>

        <SegmentedControl<Tab>
          ariaLabel="Video dars rejimi"
          value={tab}
          onChange={setTab}
          options={TABS}
        />

        {tab === "subtitr" && <SubtitrTab lines={lines} />}
        {tab === "sozlar" && <SozlarTab track={track} />}
        {tab === "gapirish" && <GapirishTab lines={lines} />}

        <LummeoCard
          padding="sm"
          className="flex items-center justify-between gap-3"
        >
          <p className="text-xs text-[var(--lm-ink-secondary)]">
            Shu matn bo‘yicha tushunish testini yechib ko‘ring.
          </p>
          <Link href="/hoeren">
            <LummeoButton size="sm" variant="secondary">
              Testga o‘tish
            </LummeoButton>
          </Link>
        </LummeoCard>
      </div>
    </Shell>
  );
}

/**
 * Click-to-load YouTube embed: shows the real video's own public thumbnail
 * first and only mounts the actual iframe once the learner taps play, so
 * YouTube's player JS/cookies aren't fetched on every page view.
 */
function VideoSection({ videos }: { videos: HoerenVideo[] }) {
  const [index, setIndex] = useState(0);
  const active = videos[index];

  return (
    <div className="space-y-2">
      {videos.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {videos.map((v, i) => (
            <button
              key={v.youtubeId}
              type="button"
              onClick={() => setIndex(i)}
              className={`min-h-8 rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
                i === index
                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
              }`}
            >
              {i === 0 ? "Qisqa qism" : "To‘liq video"}
            </button>
          ))}
        </div>
      )}
      <VideoEmbed video={active} />
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
          {active.source_label_uz}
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

function VideoEmbed({ video }: { video: HoerenVideo }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="overflow-hidden rounded-[18px] border border-[var(--lm-border)] bg-black">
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
            onClick={() => setPlaying(true)}
            aria-label={`${video.title_de} — videoni ishga tushirish`}
            className="group absolute inset-0 h-full w-full"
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

function SubtitrTab({ lines }: { lines: { de: string; uz: string }[] }) {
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
    <div className="space-y-2.5">
      {lines.map((line, idx) => (
        <LummeoCard key={idx} padding="sm" className="flex items-start gap-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[var(--lm-surface-muted)] text-[11px] font-black text-[var(--lm-ink-muted)]">
            {idx + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p lang="de" className="text-sm font-bold text-[var(--lm-ink)]">
              {line.de}
            </p>
            <p className="text-xs text-[var(--lm-ink-secondary)]">{line.uz}</p>
          </div>
          <SpeakButton
            text={line.de}
            label="Shu gapni tinglash"
            className="h-9 w-9"
          />
        </LummeoCard>
      ))}
    </div>
  );
}

function SozlarTab({ track }: { track: HoerenTrack }) {
  return (
    <LummeoCard padding="md" className="space-y-3">
      <h2 className="text-sm font-black text-[var(--lm-ink)]">
        Kalit so‘zlar · {track.vocab.length}
      </h2>
      <div className="flex flex-wrap gap-2">
        {track.vocab.map((v) => (
          <span
            key={v.de}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--lm-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--lm-ink)]"
          >
            <span className="text-[var(--lm-primary)]">{v.de}</span>
            <span className="text-[var(--lm-ink-secondary)]">— {v.uz}</span>
            <SpeakButton
              text={v.de}
              label={`${v.de} so‘zini tinglash`}
              className="h-7 w-7"
            />
          </span>
        ))}
      </div>
    </LummeoCard>
  );
}

function GapirishTab({ lines }: { lines: { de: string; uz: string }[] }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SpeakingCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [micMsg, setMicMsg] = useState<string | null>(null);

  if (!lines.length) {
    return (
      <LummeoCard padding="md">
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Bu dars uchun gapirish mashqi hali tayyorlanmagan.
        </p>
      </LummeoCard>
    );
  }

  const activeLine = lines[lineIndex];

  function reset() {
    setTranscript("");
    setResult(null);
    setError(null);
  }

  async function checkLine() {
    if (!transcript.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/speaking/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: "video-line",
          transcript: transcript.trim(),
          targetSentenceDe: activeLine.de,
          mode: "repeat",
          inputChannel: "stt",
          hasAudio: false,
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
      recordLearningActivity({
        xpEarned: 6,
        lessonIncrement: 0,
        type: "test_complete",
        sourceType: "video_lesson_speaking",
      });
    } catch {
      setError("Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <LummeoCard padding="md" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-[var(--lm-ink-muted)]">
            Gap {lineIndex + 1} / {lines.length}
          </span>
          <SpeakButton text={activeLine.de} label="Namunani eshitish" />
        </div>

        <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-3.5">
          <p lang="de" className="text-sm font-bold text-[var(--lm-ink)]">
            “{activeLine.de}”
          </p>
          <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
            {activeLine.uz}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <VoiceInputButton
            locale="de-DE"
            onTranscript={(spoken) => {
              setTranscript(spoken);
              setResult(null);
              setError(null);
            }}
            onUnsupported={(msg) => setMicMsg(msg)}
          />
          <span className="text-xs text-[var(--lm-ink-secondary)]">
            Mikrofonni bosib, gapni ayting
          </span>
        </div>

        {transcript && (
          <div className="rounded-[14px] border border-[var(--lm-border)] p-3 text-xs">
            <span className="font-bold text-[var(--lm-ink-muted)]">
              Eshitilgan matn:{" "}
            </span>
            <span className="text-[var(--lm-ink)]">{transcript}</span>
          </div>
        )}

        {micMsg && (
          <Toast tone="warning" title="Mikrofon holati" description={micMsg} />
        )}
        {error && <Toast tone="error" title={error} />}

        <LummeoButton
          fullWidth
          loading={busy}
          disabled={!transcript.trim()}
          onClick={() => void checkLine()}
        >
          <LummeoIcon name="mic" className="size-4" />
          Shu gapni ayting · Ball olish
        </LummeoButton>

        {result && (
          <div className="space-y-2.5 border-t border-[var(--lm-border)] pt-3">
            <div className="flex items-center justify-between">
              <Badge tone={result.pronunciationMeasured ? "indigo" : "amber"}>
                {result.evaluationLabelUz}
              </Badge>
              <span className="font-display text-lg font-black text-[var(--lm-ink)]">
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
            disabled={lineIndex === 0}
            onClick={() => {
              setLineIndex((i) => Math.max(0, i - 1));
              reset();
            }}
          >
            <LummeoIcon name="arrowLeft" className="size-4" />
            Oldingi
          </LummeoButton>
          <LummeoButton
            variant="secondary"
            fullWidth
            disabled={lineIndex === lines.length - 1}
            onClick={() => {
              setLineIndex((i) => Math.min(lines.length - 1, i + 1));
              reset();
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
