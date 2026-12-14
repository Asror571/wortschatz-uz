"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";
import { SpeakButton } from "@/components/audio/speak-button";
import {
  HOEREN_LEVELS,
  HOEREN_TRACKS,
  type HoerenQuestion,
  type HoerenTrack,
} from "@/lib/hoeren/tracks";

const FILTER_OPTIONS = ["Barchasi", ...HOEREN_LEVELS] as const;

export function HoerenClient() {
  const [level, setLevel] = useState<string>("Barchasi");
  const [activeTrack, setActiveTrack] = useState<HoerenTrack | null>(null);
  const [questions, setQuestions] = useState<HoerenQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongList, setWrongList] = useState<HoerenQuestion[]>([]);
  const [done, setDone] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const visibleTracks = useMemo(
    () =>
      level === "Barchasi"
        ? HOEREN_TRACKS
        : HOEREN_TRACKS.filter((t) => t.level === level),
    [level],
  );

  function startTrack(track: HoerenTrack, subset?: HoerenQuestion[]) {
    const qs = subset && subset.length ? subset : track.questions;
    setActiveTrack(track);
    setQuestions(qs);
    setIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setWrongList([]);
    setDone(false);
    setShowTranscript(false);
  }

  if (activeTrack && done) {
    const total = Math.max(1, questions.length);
    const pct = Math.round((score / total) * 100);
    return (
      <Shell>
        <div className="mx-auto max-w-xl space-y-5">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 text-center shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-black text-[var(--indigo)]">
              {activeTrack.level} · HÖREN NATIJASI
            </span>
            <h1 className="mt-3 text-3xl font-black text-[var(--text)]">
              {pct}% ({score}/{total})
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
              {activeTrack.title_uz}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {wrongList.length > 0 && (
                <Button
                  variant="accent3d"
                  onClick={() => startTrack(activeTrack, wrongList)}
                >
                  Xatolarni qayta yechish ({wrongList.length})
                </Button>
              )}
              <Button
                variant="primary3d"
                onClick={() => startTrack(activeTrack)}
              >
                Qayta tinglash
              </Button>
              <Button variant="outline" onClick={() => setActiveTrack(null)}>
                Barcha Hörenlar
              </Button>
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-[var(--muted)]">
                Audio matni (Transkript)
              </h2>
              <SpeakButton
                text={activeTrack.transcript_de}
                label="Matnni qayta tinglash"
              />
            </div>
            <p
              lang="de"
              className="text-sm font-bold leading-relaxed text-[var(--text)]"
            >
              {activeTrack.transcript_de}
            </p>
            <p className="text-xs leading-relaxed text-[var(--muted)] border-t border-[var(--line)] pt-2.5">
              {activeTrack.transcript_uz}
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  if (activeTrack) {
    const q = questions[index];
    const progress = questions.length
      ? Math.round(((index + 1) / questions.length) * 100)
      : 0;
    const isCorrect = checked && selected === q?.correct_answer;

    return (
      <Shell>
        <div className="mx-auto max-w-xl space-y-4">
          {/* Minimal Top Bar */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTrack(null)}
              aria-label="Chiqish"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:border-[#4F46E5] hover:text-[var(--text)]"
            >
              <Icon name="close" className="size-4" />
            </button>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--track)]">
              <div
                style={{ width: `${progress}%` }}
                className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
              />
            </div>
            <span className="shrink-0 text-xs font-black tabular-nums text-[var(--muted)]">
              {index + 1} / {questions.length}
            </span>
          </div>

          {/* Audio Player + Key Words Card */}
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--indigo-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--indigo)]">
                  <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                  {activeTrack.level} · {activeTrack.duration_label}
                </span>
                <h1 className="mt-1.5 text-base sm:text-lg font-black text-[var(--text)] truncate">
                  {activeTrack.title_uz}
                </h1>
              </div>
              <SpeakButton
                text={activeTrack.transcript_de}
                label="Audioni tinglash"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeTrack.vocab.map((v) => (
                <span
                  key={v.de}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)]"
                >
                  <span className="text-[var(--indigo)]">{v.de}</span>
                  <span className="text-[var(--muted)]">— {v.uz}</span>
                </span>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="text-xs font-extrabold text-[var(--indigo)] hover:underline"
              >
                {showTranscript
                  ? "Matnni yashirish ▲"
                  : "Matnni ko‘rish (Transkript) ▼"}
              </button>
              {showTranscript && (
                <div className="mt-2 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3 text-xs space-y-1.5">
                  <p
                    lang="de"
                    className="font-bold text-[var(--text)] leading-relaxed"
                  >
                    {activeTrack.transcript_de}
                  </p>
                  <p className="text-[var(--muted)] leading-relaxed">
                    {activeTrack.transcript_uz}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Question Card */}
          {q && (
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-6 space-y-4 shadow-sm">
              <h2 className="text-base sm:text-lg font-black text-[var(--text)] leading-snug">
                {q.prompt_uz}
              </h2>

              <div className="grid gap-2.5">
                {q.options.map((opt, idx) => {
                  const isPicked = selected === opt;
                  const isRightOpt = opt === q.correct_answer;
                  const style = checked
                    ? isRightOpt
                      ? "border-[#22C55E] bg-[#22C55E]/15 text-[#15803D] dark:text-[#4ADE80]"
                      : isPicked
                        ? "border-[#F43F5E] bg-[#F43F5E]/15 text-[#BE123C] dark:text-[#FB7185]"
                        : "border-[var(--line)] bg-[var(--soft)] text-[var(--muted)] opacity-70"
                    : isPicked
                      ? "border-[#4F46E5] bg-[var(--indigo-soft)] text-[var(--indigo)]"
                      : "border-[var(--line)] bg-[var(--soft)] text-[var(--text)] hover:border-[#4F46E5]/60";
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelected(opt)}
                      className={`min-h-12 w-full rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-bold flex items-center gap-3 transition ${style}`}
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[var(--card)] border border-[var(--line)] text-xs font-black text-[var(--indigo)]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="min-w-0 flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {checked && (
                <div
                  className={`rounded-2xl border-2 p-3.5 text-xs ${
                    isCorrect
                      ? "border-[#22C55E]/40 bg-[#22C55E]/10"
                      : "border-[#F43F5E]/40 bg-[#F43F5E]/10"
                  }`}
                >
                  <p
                    className={`text-sm font-black ${
                      isCorrect
                        ? "text-[#15803D] dark:text-[#4ADE80]"
                        : "text-[#BE123C] dark:text-[#FB7185]"
                    }`}
                  >
                    {isCorrect
                      ? "✓ To‘g‘ri!"
                      : `✕ Noto‘g‘ri — To‘g‘ri javob: ${q.correct_answer}`}
                  </p>
                  <p className="mt-1 font-medium text-[var(--text)] leading-relaxed">
                    {q.explanation_uz}
                  </p>
                </div>
              )}

              {!checked ? (
                <Button
                  type="button"
                  variant="primary3d"
                  size="lg"
                  className="w-full"
                  disabled={!selected}
                  onClick={() => {
                    if (!selected) return;
                    setChecked(true);
                    if (selected === q.correct_answer) {
                      setScore((s) => s + 1);
                    } else {
                      setWrongList((prev) => [...prev, q]);
                    }
                  }}
                >
                  Tekshirish
                </Button>
              ) : (
                <Button
                  type="button"
                  variant={isCorrect ? "success3d" : "danger3d"}
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    if (index + 1 < questions.length) {
                      setIndex((i) => i + 1);
                      setSelected(null);
                      setChecked(false);
                    } else {
                      setDone(true);
                    }
                  }}
                >
                  {index + 1 < questions.length
                    ? "Davom etish"
                    : "Natijani ko‘rish"}
                </Button>
              )}
            </div>
          )}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-extrabold text-[var(--indigo)]">
            <span className="size-1.5 rounded-full bg-[#F59E0B]" />
            TINGLAB TUSHUNISH · A1–C2
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-[var(--text)]">
            Hören mashqlari (0 dan Ekspertgacha)
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            O‘zbek o‘quvchilari uchun maxsus tuzilgan nemischa audio darslar,
            kalit so‘zlar va tushuntirishli testlar.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`min-h-10 rounded-xl border px-3.5 text-xs font-extrabold transition ${
                level === lvl
                  ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                  : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:border-[#4F46E5]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {visibleTracks.map((track) => (
            <div
              key={track.id}
              className="flex flex-col justify-between rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition hover:border-[#4F46E5]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[var(--indigo-soft)] px-2.5 py-1 text-xs font-black text-[var(--indigo)]">
                    {track.level}
                  </span>
                  <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
                    🎧 {track.duration_label} · {track.questions.length} savol
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-black text-[var(--text)]">
                  {track.title_uz}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {track.subtitle_uz}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="primary3d"
                  size="md"
                  className="flex-1"
                  onClick={() => startTrack(track)}
                >
                  Tinglash va yechish
                </Button>
                {track.lines && track.lines.length > 0 ? (
                  <Link
                    href={`/video/${track.id}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-3.5 text-xs font-extrabold text-[var(--indigo)] transition hover:border-[var(--indigo)]"
                  >
                    Video dars
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
