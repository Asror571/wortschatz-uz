"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/design/icon";
import type { A0Exercise } from "@/lib/a0/curriculum";

let activeExerciseAudio: HTMLAudioElement | null = null;

export function playGermanAudio(
  text: string,
  speed: "normal" | "slow" = "normal",
): void {
  if (typeof window === "undefined") return;
  const trimmed = text.trim();
  if (!trimmed) return;

  if (activeExerciseAudio) {
    activeExerciseAudio.pause();
    activeExerciseAudio = null;
  }

  const speakFallback = () => {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(trimmed);
        u.lang = "de-DE";
        u.rate = speed === "slow" ? 0.68 : 0.92;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // Audio unavailable
    }
  };

  const url = `/api/tts?text=${encodeURIComponent(trimmed)}`;
  const audio = new Audio(url);
  audio.playbackRate = speed === "slow" ? 0.75 : 1;
  activeExerciseAudio = audio;
  audio.onerror = speakFallback;
  audio.play().catch(speakFallback);
}

export function preloadGermanAudio(text?: string): void {
  if (typeof window === "undefined" || !text?.trim()) return;
  const audio = new Audio();
  audio.preload = "auto";
  audio.src = `/api/tts?text=${encodeURIComponent(text.trim())}`;
}

function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[.,!?‘’'"]/g, "")
    .replace(/\s+/g, " ");
}

function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface ExerciseResult {
  correct: boolean;
  usedUnknown: boolean;
}

interface A0ExerciseCardProps {
  exercise: A0Exercise;
  nextAudioText?: string;
  onComplete: (result: ExerciseResult) => void;
}

export function A0ExerciseCard({
  exercise,
  nextAudioText,
  onComplete,
}: A0ExerciseCardProps) {
  const [selected, setSelected] = useState<string>("");
  const [typed, setTyped] = useState<string>("");
  const [pickedWords, setPickedWords] = useState<number[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Match pairs state (bidirectional)
  const [activeDe, setActiveDe] = useState<string | null>(null);
  const [activeUz, setActiveUz] = useState<string | null>(null);
  const [matchedDe, setMatchedDe] = useState<string[]>([]);
  const [pairNotice, setPairNotice] = useState<string | null>(null);

  // Speak & compare state
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [speakError, setSpeakError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Feedback state
  const [checked, setChecked] = useState<null | {
    correct: boolean;
    usedUnknown: boolean;
  }>(null);

  // Preload next exercise audio
  useEffect(() => {
    preloadGermanAudio(nextAudioText);
  }, [nextAudioText]);

  const shuffledSentence = useMemo(() => {
    if (!exercise.sentenceWords) return [];
    return shuffleDeterministic(exercise.sentenceWords, exercise.id);
  }, [exercise.id, exercise.sentenceWords]);

  const shuffledUzPairs = useMemo(() => {
    if (!exercise.pairs) return [];
    return shuffleDeterministic(
      exercise.pairs.map((p) => p.uz),
      `${exercise.id}-uz`,
    );
  }, [exercise.id, exercise.pairs]);

  function handleCheck() {
    if (checked) {
      onComplete(checked);
      return;
    }

    let isCorrect = false;
    if (
      exercise.type === "listen_pick" ||
      exercise.type === "picture_word" ||
      exercise.type === "word_translation" ||
      exercise.type === "article_drag"
    ) {
      isCorrect =
        normalizeAnswer(selected) === normalizeAnswer(exercise.correctAnswer);
    } else if (exercise.type === "type_hear") {
      isCorrect =
        normalizeAnswer(typed) === normalizeAnswer(exercise.correctAnswer);
    } else if (exercise.type === "build_sentence") {
      const built = pickedWords.map((idx) => shuffledSentence[idx]).join(" ");
      isCorrect =
        normalizeAnswer(built) === normalizeAnswer(exercise.correctAnswer);
    } else if (exercise.type === "match_pairs") {
      isCorrect =
        (exercise.pairs?.length ?? 0) > 0 &&
        matchedDe.length === (exercise.pairs?.length ?? 0);
    } else if (
      exercise.type === "speak_compare" ||
      exercise.type === "flashcard_review"
    ) {
      isCorrect = true;
    }

    if (exercise.audioText) {
      playGermanAudio(exercise.audioText);
    }
    setChecked({ correct: isCorrect, usedUnknown: false });
  }

  function handleUnknown() {
    if (checked) return;
    if (exercise.audioText) {
      playGermanAudio(exercise.audioText);
    }
    setChecked({ correct: false, usedUnknown: true });
  }

  async function toggleRecord() {
    setSpeakError(null);
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      setSpeakError(
        "Mikrofonga ruxsat berilmadi — native audioni tinglab, ovoz chiqarib qaytarishingiz mumkin.",
      );
    }
  }

  function resolvePairSelection(de: string, uz: string) {
    if (!exercise.pairs) return;
    const target = exercise.pairs.find((p) => p.de === de);
    if (target && target.uz === uz) {
      const next = [...matchedDe, de];
      setMatchedDe(next);
      setActiveDe(null);
      setActiveUz(null);
      setPairNotice(null);
      if (next.length === exercise.pairs.length) {
        setChecked({ correct: true, usedUnknown: false });
      }
    } else {
      setActiveDe(null);
      setActiveUz(null);
      setPairNotice("Boshqa juftlikni sinab ko‘ring — shoshilmang!");
    }
  }

  function handlePairTapDe(de: string) {
    playGermanAudio(de);
    if (activeUz) {
      resolvePairSelection(de, activeUz);
    } else {
      setPairNotice(null);
      setActiveDe((prev) => (prev === de ? null : de));
    }
  }

  function handlePairTapUz(uz: string) {
    if (activeDe) {
      resolvePairSelection(activeDe, uz);
    } else {
      setPairNotice(null);
      setActiveUz((prev) => (prev === uz ? null : uz));
    }
  }

  const canCheck = (() => {
    if (checked) return true;
    switch (exercise.type) {
      case "listen_pick":
      case "picture_word":
      case "word_translation":
      case "article_drag":
        return selected.length > 0;
      case "type_hear":
        return typed.trim().length > 0;
      case "build_sentence":
        return pickedWords.length > 0;
      case "match_pairs":
        return matchedDe.length === (exercise.pairs?.length ?? 0);
      case "speak_compare":
        return true;
      case "flashcard_review":
        return flipped;
    }
  })();

  const firstLetterHint = exercise.correctAnswer
    ? `Birinchi harf: "${exercise.correctAnswer.trim().slice(0, 1)}..."`
    : "";

  return (
    <div className="space-y-5">
      {/* Prompt + Audio + Hint row */}
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-extrabold leading-snug text-[var(--text)]">
          {exercise.promptUz}
        </h2>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--indigo)] hover:bg-[var(--indigo-soft)]"
          aria-expanded={showHint}
        >
          💡 Yordam
        </button>
      </div>

      {showHint && (
        <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 px-4 py-3 text-sm text-[#78350F]">
          <p className="font-semibold">{exercise.hintUz}</p>
          {exercise.type === "type_hear" && firstLetterHint && (
            <p className="mt-1 text-xs font-bold">{firstLetterHint}</p>
          )}
        </div>
      )}

      {/* Audio button when relevant */}
      {exercise.audioText && (
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => playGermanAudio(exercise.audioText!, "normal")}
            aria-label="Nemischa talaffuzni tinglash"
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--lm-primary-soft)] px-4 py-2.5 text-sm font-extrabold text-[var(--lm-primary)] transition hover:bg-[var(--lm-primary)] hover:text-white cursor-pointer"
          >
            <Icon name="sound" className="size-5" />
            <span>Tinglash (1x)</span>
          </button>
          <button
            type="button"
            onClick={() => playGermanAudio(exercise.audioText!, "slow")}
            aria-label="Sekin talaffuzni tinglash"
            className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
          >
            <span>0.75x Sekin</span>
          </button>
          {exercise.germanDisplay && exercise.type !== "flashcard_review" && (
            <span className="text-xl font-black text-[var(--lm-ink)]">
              {exercise.germanDisplay}
            </span>
          )}
        </div>
      )}

      {/* Picture visual */}
      {exercise.type === "picture_word" && exercise.emoji && (
        <div className="flex items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--soft)] py-8 text-7xl">
          <span role="img" aria-label="Rasm">
            {exercise.emoji}
          </span>
        </div>
      )}

      {/* Multiple choice types: listen_pick, picture_word, word_translation */}
      {(exercise.type === "listen_pick" ||
        exercise.type === "picture_word" ||
        exercise.type === "word_translation") && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {(exercise.options ?? []).map((opt) => {
            const isPicked = selected === opt;
            const isCorrectOpt =
              checked &&
              normalizeAnswer(opt) === normalizeAnswer(exercise.correctAnswer);
            return (
              <button
                key={opt}
                type="button"
                disabled={Boolean(checked)}
                onClick={() => setSelected(opt)}
                className={`min-h-[52px] rounded-2xl border-2 px-4 py-3 text-left text-base font-bold transition ${
                  isCorrectOpt
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                    : isPicked
                      ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Article selector (der=blue, die=coral, das=green) */}
      {exercise.type === "article_drag" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-5 text-center">
            <span className="text-2xl font-black text-[var(--text)]">
              {selected ? `${selected} ` : "___ "}
              {exercise.noun}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                {
                  val: "der",
                  label: "der",
                  sub: "erkak",
                  cls: "border-[#2563EB] text-[#1D4ED8] bg-[#EFF6FF]",
                  activeCls: "bg-[#2563EB] text-white border-[#1D4ED8]",
                },
                {
                  val: "die",
                  label: "die",
                  sub: "ayol",
                  cls: "border-[#E11D48] text-[#BE123C] bg-[#FFF1F2]",
                  activeCls: "bg-[#E11D48] text-white border-[#BE123C]",
                },
                {
                  val: "das",
                  label: "das",
                  sub: "neytral",
                  cls: "border-[#16A34A] text-[#15803D] bg-[#F0FDF4]",
                  activeCls: "bg-[#16A34A] text-white border-[#15803D]",
                },
              ] as const
            ).map((a) => (
              <button
                key={a.val}
                type="button"
                disabled={Boolean(checked)}
                onClick={() => setSelected(a.val)}
                className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2 font-extrabold transition ${
                  selected === a.val ? a.activeCls : a.cls
                }`}
              >
                <span className="text-lg">{a.label}</span>
                <span className="text-xs opacity-85">{a.sub}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Type what you hear */}
      {exercise.type === "type_hear" && (
        <div className="space-y-2">
          <label htmlFor="a0-type-input" className="sr-only">
            Eshitgan so‘zingizni yozing
          </label>
          <input
            id="a0-type-input"
            type="text"
            value={typed}
            disabled={Boolean(checked)}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canCheck) handleCheck();
            }}
            placeholder="Eshitgan so‘zingizni yozing..."
            autoComplete="off"
            className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 text-base font-semibold text-[var(--text)] focus:border-[#4338CA] focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            {["ä", "ö", "ü", "ß"].map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={Boolean(checked)}
                onClick={() => setTyped((t) => t + ch)}
                className="min-h-11 min-w-11 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 text-base font-bold text-[var(--text)] hover:border-[#4338CA]"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Build the sentence (tap word chips) */}
      {exercise.type === "build_sentence" && (
        <div className="space-y-4">
          <div className="flex min-h-[64px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--soft)] p-3">
            {pickedWords.length === 0 ? (
              <span className="text-sm text-[var(--muted)]">
                Pastdagi so‘zlarni ketma-ket bosing...
              </span>
            ) : (
              pickedWords.map((idx, pos) => (
                <button
                  key={`${idx}-${pos}`}
                  type="button"
                  disabled={Boolean(checked)}
                  onClick={() =>
                    setPickedWords((prev) => prev.filter((_, i) => i !== pos))
                  }
                  className="min-h-11 rounded-xl bg-[#4338CA] px-3.5 py-2 text-sm font-bold text-white"
                >
                  {shuffledSentence[idx]}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {shuffledSentence.map((word, idx) => {
              const used = pickedWords.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={used || Boolean(checked)}
                  onClick={() => setPickedWords((prev) => [...prev, idx])}
                  className={`min-h-11 rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition ${
                    used
                      ? "border-transparent bg-[var(--soft)] text-transparent"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#4338CA]"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Match pairs */}
      {exercise.type === "match_pairs" && exercise.pairs && (
        <div className="space-y-3">
          {pairNotice && (
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
              {pairNotice}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              {exercise.pairs.map((pair) => {
                const isDone = matchedDe.includes(pair.de);
                const isSelected = activeDe === pair.de;
                return (
                  <button
                    key={pair.de}
                    type="button"
                    disabled={isDone}
                    onClick={() => handlePairTapDe(pair.de)}
                    className={`min-h-12 w-full rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold transition ${
                      isDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 opacity-70"
                        : isSelected
                          ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
                    }`}
                  >
                    {pair.de}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {shuffledUzPairs.map((uz) => {
                const owner = exercise.pairs!.find((p) => p.uz === uz);
                const isDone = owner ? matchedDe.includes(owner.de) : false;
                const isSelected = activeUz === uz;
                return (
                  <button
                    key={uz}
                    type="button"
                    disabled={isDone}
                    onClick={() => handlePairTapUz(uz)}
                    className={`min-h-12 w-full rounded-2xl border-2 px-3 py-2 text-left text-sm font-semibold transition ${
                      isDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 opacity-70"
                        : isSelected
                          ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
                    }`}
                  >
                    {uz}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Speak and compare (no harsh scoring) */}
      {exercise.type === "speak_compare" && (
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
          <p className="text-sm text-[var(--muted)]">
            Avval namunani tinglang, keyin o‘z ovozingizni yozib solishtiring.
            Bu yerda ball kesilmaydi — faqat mashq!
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void toggleRecord()}
              className={`min-h-12 rounded-2xl px-5 py-2.5 text-sm font-extrabold text-white transition ${
                recording ? "bg-amber-600" : "bg-[#4338CA] hover:bg-[#2A2490]"
              }`}
            >
              {recording ? "⏹ Yozishni to‘xtatish" : "🎙️ Ovoz yozish"}
            </button>
            {recordedUrl && (
              <audio
                controls
                src={recordedUrl}
                className="h-12 max-w-full"
                aria-label="Sizning yozib olgan ovozingiz"
              />
            )}
          </div>
          {speakError && (
            <p className="text-xs font-semibold text-[#B45309]">{speakError}</p>
          )}
        </div>
      )}

      {/* Flashcard review */}
      {exercise.type === "flashcard_review" && (
        <button
          type="button"
          onClick={() => {
            setFlipped((v) => !v);
            if (exercise.audioText) playGermanAudio(exercise.audioText);
          }}
          className="flex min-h-[160px] w-full flex-col items-center justify-center rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm transition hover:border-[#4338CA]"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--indigo)]">
            {flipped ? "O‘zbekcha ma’nosi" : "Ag‘darish uchun bosing"}
          </span>
          <span className="mt-2 text-2xl font-black text-[var(--text)]">
            {flipped ? exercise.correctAnswer : exercise.germanDisplay}
          </span>
        </button>
      )}

      {/* Gentle Coaching Feedback (NO red walls) */}
      {checked && (
        <div
          role="status"
          className={`rounded-2xl border p-4 ${
            checked.correct
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-amber-300 bg-amber-50 text-amber-950"
          }`}
        >
          <p className="text-sm font-extrabold">
            {checked.correct
              ? "Barakalla! To‘g‘ri topdingiz."
              : checked.usedUnknown
                ? "Muammo yo‘q — shunday o‘rganiladi!"
                : "Deyarli! To‘g‘ri javobni eslab qoling:"}
          </p>
          {!checked.correct && exercise.correctAnswer !== "matched" && (
            <p className="mt-1 text-base font-black">
              To‘g‘ri javob: {exercise.correctAnswer}
            </p>
          )}
          <p className="mt-1 text-sm opacity-90">{exercise.whyUz}</p>
        </div>
      )}

      {/* Sticky-ready Action Bar */}
      <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
        {!checked &&
          exercise.type !== "speak_compare" &&
          exercise.type !== "flashcard_review" && (
            <button
              type="button"
              onClick={handleUnknown}
              className="min-h-[52px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-bold text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--text)] sm:w-40"
            >
              Bilmayman
            </button>
          )}
        <button
          type="button"
          disabled={!canCheck}
          onClick={handleCheck}
          className="min-h-[52px] flex-1 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white shadow-sm transition hover:bg-[#2A2490] disabled:opacity-45"
        >
          {checked
            ? "Davom etish →"
            : exercise.type === "speak_compare" ||
                exercise.type === "flashcard_review"
              ? "Davom etish →"
              : "Tekshirish"}
        </button>
      </div>
    </div>
  );
}
