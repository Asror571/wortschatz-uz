"use client";

import React, { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/learning/shell";
import {
  SPEAKING_TASKS,
  type SpeakingCheckResult,
  type SpeakingTask,
} from "@/lib/speaking/evaluator";
import {
  Badge,
  Chip,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { VoiceInputButton } from "@/components/search/voice-input";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";

export function SpeakingStudio() {
  const [selectedTask, setSelectedTask] = useState<SpeakingTask>(SPEAKING_TASKS[0]);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SpeakingCheckResult | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  async function toggleRecording() {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }

    setMicError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(
        "Brauzeringizda mikrofon yozuvi qo‘llab-quvvatlanmaydi. Quyidagi ovozli matn maydonidan foydalanishingiz mumkin.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recorderRef.current = rec;
      setSeconds(0);
      setAudioUrl(null);
      rec.start();
      setRecording(true);
    } catch {
      setMicError(
        "Mikrofonga ruxsat berilmagan. Brauzer manzil satridagi qulf belgisidan mikrofonni yoqing yoki matn orqali tekshiring.",
      );
    }
  }

  async function analyzeSpeech() {
    if (!transcript.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/speaking/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: selectedTask.id,
          transcript: transcript.trim(),
          targetSentenceDe: selectedTask.targetSentenceDe,
        }),
      });
      if (res.ok) {
        setResult((await res.json()) as SpeakingCheckResult);
        recordLearningActivity({
          xpEarned: 10,
          lessonIncrement: 1,
          type: "test_complete",
          sourceType: "speaking_practice",
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        <div>
          <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
              <LummeoIcon name="mic" className="size-5" />
            </span>
            Talaffuz va Gapirish (Sprechen)
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            Vorstellen, Bitten va Planen mashqlari · Har bir so‘z bo‘yicha
            talaffuz aniqligi
          </p>
        </div>

        {/* Task Cards: Vorstellen / Bitten / Planen */}
        <div className="grid gap-3 sm:grid-cols-3">
          {SPEAKING_TASKS.map((t) => {
            const active = selectedTask.id === t.id;
            return (
              <LummeoCard
                key={t.id}
                variant="interactive"
                padding="sm"
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedTask(t);
                  setResult(null);
                  setTranscript("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedTask(t);
                  }
                }}
                className={
                  active ? "border-2 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]" : ""
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="indigo">{t.category}</Badge>
                  <Badge tone="neutral">{t.level}</Badge>
                </div>
                <p className="mt-2 font-display text-sm font-bold text-[var(--lm-ink)]">
                  {t.titleUz}
                </p>
              </LummeoCard>
            );
          })}
        </div>

        {/* Active Prompt + Recorder + Waveform + Playback */}
        <LummeoCard padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                {selectedTask.category} · {selectedTask.level}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
                {selectedTask.promptDe}
              </h2>
              <p className="text-xs text-[var(--lm-ink-secondary)]">
                {selectedTask.promptUz}
              </p>
            </div>
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => playGermanAudio(selectedTask.targetSentenceDe, "slow")}
            >
              <LummeoIcon name="volume" className="size-4" />
              Namunani eshitish
            </LummeoButton>
          </div>

          <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-3.5 text-sm font-semibold text-[var(--lm-ink)]">
            “{selectedTask.targetSentenceDe}”
          </div>

          {/* Recorder Controls + Animated Waveform */}
          <div className="flex flex-wrap items-center gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4">
            <LummeoButton
              variant={recording ? "destructive" : "primary"}
              onClick={() => void toggleRecording()}
            >
              <LummeoIcon name={recording ? "stop" : "mic"} className="size-4" />
              {recording ? "To‘xtatish" : "Ovoz yozish"}
            </LummeoButton>

            <VoiceInputButton
              locale="de-DE"
              onTranscript={(spoken) => setTranscript(spoken)}
              onUnsupported={(msg) => setMicError(msg)}
            />

            <span className="font-mono text-sm font-bold text-[var(--lm-ink)]">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>

            {/* Waveform bars */}
            <div className="flex flex-1 items-center gap-1 h-8" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all ${
                    recording
                      ? "bg-[var(--lm-primary)] animate-pulse"
                      : "bg-[var(--lm-border-strong)]"
                  }`}
                  style={{
                    height: recording ? `${25 + ((i * 19) % 70)}%` : "25%",
                  }}
                />
              ))}
            </div>
          </div>

          {audioUrl && (
            <audio controls src={audioUrl} className="w-full" />
          )}

          {micError && (
            <Toast
              tone="warning"
              title="Mikrofon holati"
              description={micError}
              onDismiss={() => setMicError(null)}
            />
          )}

          <Textarea
            label="Eshitilgan nemischa nutq (de-DE)"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            maxChars={800}
            placeholder="Mikrofon orqali gapiring yoki tekshirish uchun matn kiriting..."
          />

          <div className="flex flex-wrap gap-2">
            <LummeoButton
              fullWidth
              loading={busy}
              disabled={!transcript.trim()}
              onClick={() => void analyzeSpeech()}
            >
              Talaffuzni tahlil qilish
            </LummeoButton>
          </div>
        </LummeoCard>

        {/* Per-word pronunciation confidence (green / amber / red) */}
        {result && (
          <LummeoCard padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                Natija: {result.overallScore}%
              </h3>
              <div className="flex gap-1.5 text-[11px] font-bold">
                <Chip selected={false}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[#22A06B]" />
                    Aniq
                  </span>
                </Chip>
                <Chip selected={false}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[#F59E0B]" />
                    O‘rtacha
                  </span>
                </Chip>
                <Chip selected={false}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[#F4607A]" />
                    Qayta mashq
                  </span>
                </Chip>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.words.map((w, idx) => (
                <span
                  key={`${w.word}-${idx}`}
                  title={`${w.confidence}%`}
                  className={`rounded-xl border px-3 py-1.5 font-display text-sm font-bold ${
                    w.status === "green"
                      ? "border-[#22A06B]/40 bg-[#ECFDF5] text-[#15803D]"
                      : w.status === "amber"
                        ? "border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309]"
                        : "border-[#F4607A]/40 bg-[#FFF1F3] text-[#BE123C]"
                  }`}
                >
                  {w.word} <span className="font-mono text-[10px] opacity-80">{w.confidence}%</span>
                </span>
              ))}
            </div>

            <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-[var(--lm-ink-secondary)]">
              {result.tipsUz.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </LummeoCard>
        )}
      </div>
    </Shell>
  );
}
