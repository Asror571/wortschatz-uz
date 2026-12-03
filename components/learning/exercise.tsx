"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Word, ExerciseMode } from "@/lib/learning/schema";
import { cloze, german, options, shuffled } from "@/lib/learning/exercises";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/audio/speak-button";
import { PronounceCheck } from "@/components/audio/pronounce-check";
import { AudioButton, GermanWord, WordCard } from "./word-card";
import { WordPicture } from "./word-picture";
import { Icon } from "@/components/design/icon";
import { playTactileClick, triggerHaptic } from "@/lib/ui/feedback";

export function Exercise({
  word,
  pool,
  mode,
  busy,
  onAnswer,
}: {
  word: Word;
  pool: Word[];
  mode: ExerciseMode;
  busy: boolean;
  onAnswer: (answer: string, assisted?: boolean) => void;
}) {
  const t = useTranslations("Study");
  const answerInput = useRef<HTMLInputElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const [input, setInput] = useState("");
  const [assisted, setAssisted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [choices] = useState(() => shuffled(options(word, pool, mode)));
  const [letters] = useState(() => shuffled(Array.from(german(word))));
  const [picked, setPicked] = useState<number[]>([]);
  const gap = mode === "cloze" ? cloze(word) : null;

  // Keyboard navigation for 3D Flashcard: Space to flip, 1/2/3 to answer
  useEffect(() => {
    if (mode !== "flashcard") return;
    function handleKeyDown(event: KeyboardEvent) {
      if (busy) return;
      if (event.key === " " && !flipped) {
        event.preventDefault();
        setFlipped(true);
        playTactileClick();
        return;
      }
      if (flipped) {
        if (event.key === "1") {
          playTactileClick();
          onAnswer("again");
        } else if (event.key === "2") {
          playTactileClick();
          onAnswer("hard");
        } else if (event.key === "3") {
          playTactileClick();
          onAnswer("good");
        } else if (event.key === "4") {
          playTactileClick();
          onAnswer("easy");
        } else if (event.key === "ArrowLeft") {
          playTactileClick();
          onAnswer("again");
        } else if (event.key === "ArrowRight") {
          playTactileClick();
          onAnswer("good");
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, flipped, busy, onAnswer]);

  function insertCharacter(char: string) {
    if (mode === "typing") setAssisted(true);
    const field = answerInput.current;
    const start = field?.selectionStart ?? input.length;
    const end = field?.selectionEnd ?? start;
    setInput(input.slice(0, start) + char + input.slice(end));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + char.length, start + char.length);
    });
  }

  if (mode === "flashcard")
    return (
      <div
        data-testid="flashcard"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse")
            gesture.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => {
          gesture.current = null;
        }}
        onPointerUp={(event) => {
          const start = gesture.current;
          gesture.current = null;
          if (!start || busy) return;
          const dx = event.clientX - start.x,
            dy = event.clientY - start.y;
          if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 2) return;
          if (!flipped) {
            setFlipped(true);
            return;
          }
          onAnswer(dx > 0 ? "good" : "again");
        }}
      >
        <p className="mb-4 text-center text-sm font-semibold text-[var(--ds-muted)]">
          {t("flashcardHint")} · Space / Kartani bosing
        </p>

        {/* 3D Flip Card */}
        <div
          className="perspective-1000 w-full cursor-pointer select-none"
          onClick={() => {
            playTactileClick();
            triggerHaptic();
            setFlipped(!flipped);
          }}
          role="button"
          tabIndex={0}
          aria-label={
            flipped
              ? "Orqa tomoni ko‘rinmoqda, aylantirish uchun bosing"
              : "Old tomoni ko‘rinmoqda, aylantirish uchun bosing"
          }
        >
          <div
            className={`card-3d card-3d-interactive grid w-full transform-style-3d transition-transform duration-300 ${
              flipped ? "rotate-y-180" : ""
            }`}
          >
            {/* FRONT FACE */}
            <div className="col-start-1 row-start-1 flex min-h-[320px] sm:min-h-[360px] flex-col items-center justify-between p-5 sm:p-8 text-center backface-hidden">
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--soft)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  {t("word")}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  {word.article ? (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black uppercase text-white shadow-xs ${
                        word.article === "der"
                          ? "bg-[var(--der)]"
                          : word.article === "die"
                            ? "bg-[var(--die)]"
                            : "bg-[var(--das)]"
                      }`}
                    >
                      {word.article === "der"
                        ? "■"
                        : word.article === "die"
                          ? "▲"
                          : "●"}{" "}
                      {word.article}
                    </span>
                  ) : null}
                  <span onClick={(e) => e.stopPropagation()}>
                    <AudioButton word={word} />
                  </span>
                </div>
              </div>

              <div className="my-auto w-full py-6">
                <h2 className="break-words text-3xl sm:text-5xl font-black tracking-tight text-[var(--text)]">
                  <GermanWord word={word} />
                </h2>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {word.plural ? (
                    <span className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
                      {t(word.plural_notation ? "pluralNotation" : "plural")}:{" "}
                      {word.plural}
                    </span>
                  ) : null}
                  {word.pos !== "other" ? (
                    <span className="inline-flex rounded-xl bg-[var(--indigo-soft)] px-3 py-1 text-xs font-extrabold text-[var(--indigo)]">
                      {t(`partsOfSpeech.${word.pos}`)}
                    </span>
                  ) : null}
                </div>
              </div>

              <p className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
                <Icon name="repeat" className="size-3.5" />
                Aylantirish uchun bosing (yoki Space)
              </p>
            </div>

            {/* BACK FACE */}
            <div className="col-start-1 row-start-1 flex min-h-[320px] sm:min-h-[360px] flex-col items-center justify-between p-5 sm:p-8 text-center backface-hidden rotate-y-180 bg-[var(--card)] rounded-[24px]">
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-[var(--soft)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  Tarjima & Misol
                </span>
                <span className="shrink-0" onClick={(e) => e.stopPropagation()}>
                  <AudioButton word={word} />
                </span>
              </div>

              <div className="my-auto w-full space-y-3.5 py-4">
                <div className="mx-auto max-w-[132px]">
                  <WordPicture word={word} compact />
                </div>
                <p className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 text-xl sm:text-2xl font-black text-[var(--text)]">
                  {word.translation_uz}
                </p>
                {word.example_de ? (
                  <blockquote
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text)] leading-snug">
                        {word.example_de}
                      </p>
                      {word.example_uz ? (
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {word.example_uz}
                        </p>
                      ) : null}
                    </div>
                    <SpeakButton
                      word={word}
                      kind="example"
                      label="Misol gapni tinglash"
                    />
                  </blockquote>
                ) : null}
                <div onClick={(e) => e.stopPropagation()}>
                  <PronounceCheck expected={german(word)} />
                </div>
              </div>

              <p className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
                <Icon name="repeat" className="size-3.5" />
                Oldinga qaytish uchun bosing
              </p>
            </div>
          </div>
        </div>

        {/* Hidden WordCard for test & accessibility parity */}
        <div className="sr-only">
          <WordCard word={word} translation={flipped} />
        </div>

        {!flipped ? (
          <Button
            className="btn-3d btn-3d-primary mt-6 w-full min-h-14 text-base"
            onClick={() => {
              playTactileClick();
              triggerHaptic();
              setFlipped(true);
            }}
          >
            {t("flip")} <span className="text-xs opacity-75">(Space)</span>
          </Button>
        ) : (
          <div
            className="session-actions mt-6 grid grid-cols-3 gap-3"
            aria-label={t("ratingTitle")}
          >
            <Button
              className="btn-3d btn-3d-danger min-h-14 font-extrabold flex-col py-2"
              disabled={busy}
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                onAnswer("again");
              }}
            >
              <span>{t("ratings.again")}</span>
              <span className="text-[10px] font-normal opacity-75">1</span>
            </Button>
            <Button
              className="btn-3d btn-3d-accent min-h-14 font-extrabold flex-col py-2"
              disabled={busy}
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                onAnswer("hard");
              }}
            >
              <span>{t("ratings.hard")}</span>
              <span className="text-[10px] font-normal opacity-75">2</span>
            </Button>
            <Button
              className="btn-3d btn-3d-success min-h-14 font-extrabold flex-col py-2"
              disabled={busy}
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                onAnswer("good");
              }}
            >
              <span>{t("ratings.good")}</span>
              <span className="text-[10px] font-normal opacity-75">3</span>
            </Button>
          </div>
        )}
      </div>
    );
  return (
    <section
      data-testid="exercise"
      data-mode={mode}
      className="flex min-h-[390px] sm:min-h-[420px] flex-col justify-between rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-7 shadow-sm"
    >
      <div className="min-h-[118px] rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 sm:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
            <span className="size-1.5 rounded-full bg-[#F59E0B]" />
            {t(`prompt.${mode}`)}
          </span>
          {mode === "multiple_choice_de_uz" ? (
            <SpeakButton word={word} label="So‘zni tinglash" />
          ) : null}
        </div>
        {mode === "listening" ? (
          <div className="mt-4 flex justify-center">
            <AudioButton word={word} />
          </div>
        ) : gap ? (
          <p className="mt-3 break-words text-xl sm:text-2xl font-bold leading-relaxed text-[var(--text)]">
            {gap.before}
            <span
              className="mx-1.5 inline-block min-w-14 border-b-3 border-[#4F46E5] px-4 text-center text-[var(--indigo)]"
              aria-label={t("gap")}
            >
              …
            </span>
            {gap.after}
          </p>
        ) : (
          <p className="mt-3 break-words text-2xl sm:text-3xl leading-snug font-black tracking-tight text-[var(--text)]">
            {mode === "multiple_choice_de_uz" ? (
              <GermanWord word={word} />
            ) : (
              word.translation_uz
            )}
          </p>
        )}
      </div>
      {mode === "multiple_choice_de_uz" || mode === "multiple_choice_uz_de" ? (
        <div className="mt-7 space-y-5">
          <div className="grid gap-3">
            {choices.map((choice, idx) => {
              const isSelected = selectedChoice === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  className={`group min-h-14 w-full rounded-2xl border-2 px-4 py-3.5 text-left text-base font-bold flex items-center justify-between gap-3 transition active:scale-[0.99] disabled:opacity-50 ${
                    isSelected
                      ? "border-[#4F46E5] bg-[var(--indigo-soft)] text-[var(--indigo)] shadow-xs"
                      : "border-[var(--line)] bg-[var(--soft)] text-[var(--text)] hover:border-[#4F46E5]/60 hover:bg-[var(--indigo-soft)]/50"
                  }`}
                  disabled={busy}
                  onClick={() => {
                    playTactileClick();
                    triggerHaptic();
                    setSelectedChoice(choice);
                  }}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg border text-xs font-black transition-colors ${
                        isSelected
                          ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                          : "border-[var(--line)] bg-[var(--card)] text-[var(--indigo)] group-hover:border-[#4F46E5]"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="min-w-0 break-words">
                      {mode === "multiple_choice_uz_de" &&
                      pool.some((w) => german(w) === choice) ? (
                        <GermanWord
                          word={pool.find((w) => german(w) === choice)!}
                        />
                      ) : (
                        choice
                      )}
                    </span>
                  </span>
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                      isSelected
                        ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                        : "border-[var(--line)]"
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected ? (
                      <Icon name="check" className="size-3" />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
          <Button
            type="button"
            variant="primary3d"
            size="lg"
            className="w-full"
            disabled={busy || !selectedChoice}
            onClick={() => {
              if (selectedChoice) onAnswer(selectedChoice);
            }}
          >
            {t("check")}
          </Button>
        </div>
      ) : mode === "scramble" ? (
        <div className="mt-7">
          <output
            className="flex min-h-14 items-center rounded-2xl border border-[var(--line)] bg-[var(--indigo-soft)] px-4 py-3 text-2xl font-black text-[var(--indigo)] tracking-wide"
            aria-live="polite"
          >
            {picked.map((index) => letters[index]).join("") || "…"}
          </output>
          <div className="mt-4 flex flex-wrap gap-2">
            {letters.map((letter, index) => (
              <button
                key={index}
                className="btn-3d btn-3d-secondary min-h-12 min-w-12 text-base font-extrabold disabled:opacity-30"
                disabled={busy || picked.includes(index)}
                aria-label={letter === " " ? t("space") : letter}
                onClick={() => {
                  playTactileClick();
                  triggerHaptic();
                  setPicked([...picked, index]);
                }}
              >
                {letter === " " ? "␣" : letter}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button
              variant="secondary3d"
              disabled={busy}
              onClick={() => setPicked([])}
            >
              {t("clear")}
            </Button>
            <Button
              variant="primary3d"
              disabled={busy || picked.length === 0}
              onClick={() =>
                onAnswer(picked.map((index) => letters[index]).join(""))
              }
            >
              {t("check")}
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="mt-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (input.trim()) onAnswer(input, assisted);
          }}
        >
          <label className="mb-2 block text-sm font-semibold" htmlFor="answer">
            {t("answer")}
          </label>
          <input
            autoFocus
            ref={answerInput}
            id="answer"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-h-13 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-3.5 text-lg font-bold shadow-xs focus:border-primary focus:outline-none"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={busy}
          />
          {mode === "typing" ? (
            <p className="mt-3 text-sm text-[var(--ds-muted)]">
              {t("answerLettersHint")}
            </p>
          ) : null}
          {mode === "typing" && !assisted ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(["ä", "ö", "ü", "ß"] as const).map((char) => (
                <button
                  type="button"
                  key={`umlaut-${char}`}
                  className="btn-3d btn-3d-secondary min-h-11 min-w-11 text-base font-extrabold"
                  disabled={busy}
                  aria-label={char}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    playTactileClick();
                    triggerHaptic();
                    insertCharacter(char);
                  }}
                >
                  {char}
                </button>
              ))}
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={busy}
                onClick={() => setAssisted(true)}
              >
                {t("letterHelp")}
              </Button>
            </div>
          ) : null}
          {mode !== "typing" || assisted ? (
            <div
              role="group"
              className="mt-3 flex flex-wrap gap-2"
              aria-label={t(
                mode === "typing" ? "answerLetters" : "germanCharacters",
              )}
            >
              {(mode === "typing" ? letters : ["ä", "ö", "ü", "ß"]).map(
                (char, index) => (
                  <button
                    type="button"
                    key={`${char}-${index}`}
                    className="btn-3d btn-3d-secondary min-h-12 min-w-12 text-base font-extrabold"
                    disabled={busy}
                    aria-label={char === " " ? t("space") : char}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      playTactileClick();
                      triggerHaptic();
                      insertCharacter(char);
                    }}
                  >
                    {char === " " ? "␣" : char}
                  </button>
                ),
              )}
            </div>
          ) : null}
          <Button
            variant="primary3d"
            className="mt-6 w-full min-h-14 text-base"
            disabled={busy || !input.trim()}
          >
            {t("check")}
          </Button>
        </form>
      )}
    </section>
  );
}
export function Matching({
  words,
  busy,
  onAttempt,
  matched,
}: {
  words: Word[];
  busy: boolean;
  onAttempt: (word: Word, answer: string) => Promise<boolean>;
  matched: string[];
}) {
  const t = useTranslations("Study");
  const [right] = useState(() => shuffled(words));
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  async function choose(id: string) {
    if (!selected || busy) return;
    const word = words.find((w) => w.id === selected);
    if (!word) return;
    const correct = await onAttempt(word, id);
    setWrong(!correct);
    setSelected(null);
  }
  return (
    <section className="card-3d p-5 sm:p-7">
      <h2 className="mb-5 text-base font-extrabold">{t("prompt.matching")}</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-3">
          {words.map((word) => (
            <button
              key={word.id}
              disabled={busy || matched.includes(word.id)}
              aria-pressed={selected === word.id}
              className={`option-3d min-h-14 w-full break-words p-3.5 text-sm font-bold text-left disabled:opacity-35 ${
                selected === word.id ? "selected" : ""
              }`}
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                setSelected(word.id);
                setWrong(false);
              }}
            >
              <GermanWord word={word} />
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((word) => (
            <button
              key={word.id}
              disabled={busy || !selected || matched.includes(word.id)}
              className="option-3d min-h-14 w-full break-words p-3.5 text-sm font-bold text-left disabled:opacity-35"
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                void choose(word.id);
              }}
            >
              {word.translation_uz}
            </button>
          ))}
        </div>
      </div>
      <p
        className="mt-4 text-sm font-semibold text-[var(--ds-muted)]"
        aria-live="polite"
      >
        {wrong ? t("matchRetry") : t("matched", { count: matched.length })}
      </p>
    </section>
  );
}
