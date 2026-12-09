"use client";

import React, { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/learning/shell";
import {
  SPEAKING_TASKS,
  type SpeakingCheckResult,
  type SpeakingInputChannel,
  type SpeakingResponseMode,
  type SpeakingTask,
} from "@/lib/speaking/evaluator";
import {
  Badge,
  Chip,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  SegmentedControl,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { VoiceInputButton } from "@/components/search/voice-input";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";

export function SpeakingStudio() {
  const [selectedTask, setSelectedTask] = useState<SpeakingTask>(SPEAKING_TASKS[0]);
  const [responseMode, setResponseMode] = useState<SpeakingResponseMode>("free");
  const [inputChannel, setInputChannel] = useState<SpeakingInputChannel>("text");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<SpeakingCheckResult | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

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
      setAudioUrl(null);
      setAudioBlob(null);
      rec.start();
      setRecording(true);
    } catch {
      setMicError(
        "Mikrofonga ruxsat berilmagan. Brauzer manzil satridagi qulf belgisidan mikrofonni yoqing yoki matn orqali tekshiring.",
      );
    }
  }

  async function analyzeSpeech() {
    if (!transcript.trim() && !audioBlob) return;
    setBusy(true);
    setSubmitError(null);
    let effectiveTranscript = transcript.trim();
    const channel: SpeakingInputChannel = audioUrl ? "audio" : inputChannel;
    try {
      if (!effectiveTranscript && audioBlob) {
        const form = new FormData();
        form.set("level", selectedTask.level);
        form.set("promptDe", selectedTask.targetSentenceDe);
        form.set("durationSeconds", String(Math.max(1, seconds)));
        form.set("audio", new File([audioBlob], "speaking.webm", { type: audioBlob.type || "audio/webm" }));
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
        setSubmitError(
          "Audio matnini aniqlab bo‘lmadi. Qayta gapirib ko‘ring yoki matn maydoniga yozib tekshiring.",
        );
        return;
      }

      const res = await fetch("/api/speaking/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: selectedTask.id,
          transcript: effectiveTranscript,
          targetSentenceDe: selectedTask.targetSentenceDe,
          mode: responseMode,
          inputChannel: channel,
          hasAudio: Boolean(audioUrl),
        }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        setSubmitError(errBody?.error ?? "Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.");
        return;
      }
      setResult((await res.json()) as SpeakingCheckResult);
      recordLearningActivity({
        xpEarned: 10,
        lessonIncrement: 1,
        type: "test_complete",
        sourceType: "speaking_practice",
      });
    } catch {
      setSubmitError("Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.");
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
                  setAudioUrl(null);
                  setAudioBlob(null);
                  setInputChannel("text");
                  setSubmitError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedTask(t);
                    setResult(null);
                    setTranscript("");
                    setAudioUrl(null);
                    setAudioBlob(null);
                    setInputChannel("text");
                    setSubmitError(null);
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
              Tekshiruv usuli:
            </span>
            <SegmentedControl<SpeakingResponseMode>
              ariaLabel="Gapirish rejimi"
              value={responseMode}
              onChange={(m) => {
                setResponseMode(m);
                setResult(null);
              }}
              options={[
                { value: "free", label: "Erkin javob" },
                { value: "repeat", label: "Namunani takrorlash" },
              ]}
            />
          </div>

          <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-3.5 text-sm font-semibold text-[var(--lm-ink)]">
            <span className="mr-1.5 text-xs font-bold text-[var(--lm-ink-muted)]">
              Namuna:
            </span>
            “{selectedTask.targetSentenceDe}”
          </div>

          {/* Recorder Controls + Animated Waveform */}
          <div className="flex flex-wrap items-center gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4">
            <LummeoButton
              variant={recording ? "destructive" : "primary"}
              onClick={() => void toggleRecording()}
            >
              <LummeoIcon name={recording ? "stop" : "mic"} className="size-4" />
              {recording
                ? "To‘xtatish"
                : audioUrl
                  ? "Qayta yozish"
                  : "Ovoz yozish"}
            </LummeoButton>

            <VoiceInputButton
              locale="de-DE"
              onTranscript={(spoken) => {
                setTranscript(spoken);
                if (!audioUrl) setInputChannel("stt");
              }}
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
            label="Nemischa nutq yoki matn (de-DE)"
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              if (!audioUrl) setInputChannel("text");
            }}
            maxChars={800}
            placeholder="Mikrofon orqali gapiring yoki tekshirish uchun matn kiriting..."
          />

          {submitError && <Toast tone="error" title={submitError} />}

          <div className="flex flex-wrap gap-2">
            <LummeoButton
              fullWidth
              loading={busy}
              disabled={!transcript.trim() && !audioBlob}
              onClick={() => void analyzeSpeech()}
            >
              {audioUrl ? "Audio va javobni tahlil qilish" : "Javobni tahlil qilish"}
            </LummeoButton>
          </div>
        </LummeoCard>

        {/* Result Card (Honest by Mode & Channel) */}
        {result && (
          <LummeoCard padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <Badge tone={result.pronunciationMeasured ? "indigo" : "amber"}>
                  {result.evaluationLabelUz}
                </Badge>
                <h3 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                  {result.pronunciationMeasured
                    ? `Natija: ${result.overallScore}%`
                    : `Vazifa va grammatika: ${result.overallScore}%`}
                </h3>
              </div>
              {result.pronunciationMeasured && (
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
              )}
            </div>

            {result.criteria && (
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-2.5">
                  <span className="block text-[10px] text-[var(--lm-ink-muted)]">
                    Vazifaga moslik
                  </span>
                  <span className="font-mono text-sm text-[var(--lm-ink)]">
                    {result.criteria.task}%
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-2.5">
                  <span className="block text-[10px] text-[var(--lm-ink-muted)]">
                    Tushunarlilik
                  </span>
                  <span className="font-mono text-sm text-[var(--lm-ink)]">
                    {result.criteria.clarity}%
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-2.5">
                  <span className="block text-[10px] text-[var(--lm-ink-muted)]">
                    Grammatika
                  </span>
                  <span className="font-mono text-sm text-[var(--lm-ink)]">
                    {result.criteria.grammar}%
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {result.words.map((w, idx) => (
                <span
                  key={`${w.word}-${idx}`}
                  title={result.pronunciationMeasured ? `${w.confidence}%` : undefined}
                  className={`rounded-xl border px-3 py-1.5 font-display text-sm font-bold ${
                    w.status === "green"
                      ? "border-[#22A06B]/40 bg-[#ECFDF5] text-[#15803D] dark:bg-[#052E16] dark:text-[#4ADE80]"
                      : w.status === "amber"
                        ? "border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309] dark:bg-[#3F2D16] dark:text-[#FBBF24]"
                        : "border-[#F4607A]/40 bg-[#FFF1F3] text-[#BE123C] dark:bg-[#4C0519] dark:text-[#FDA4AF]"
                  }`}
                >
                  {w.word}
                  {result.pronunciationMeasured ? (
                    <span className="ml-1 font-mono text-[10px] opacity-80">
                      {w.confidence}%
                    </span>
                  ) : null}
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
