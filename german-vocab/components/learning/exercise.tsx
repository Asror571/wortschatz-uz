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
            className={`card-3d card-3d-interactive relative min-h-[360px] sm:min-h-[400px] w-full transform-style-3d transition-transform duration-300 ${
              flipped ? "rotate-y-180" : ""
            }`}
          >
            {/* FRONT FACE */}
            <div className="absolute inset-0 flex flex-col items-center justify-between p-7 sm:p-10 text-center backface-hidden">
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ds-muted)]">
                  {t("word")}
                </span>
                <span className="flex items-center gap-2">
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
                </span>
              </div>

              <div className="my-auto py-6">
                <h2 className="break-words text-4xl sm:text-5xl font-extrabold tracking-tight">
                  <GermanWord word={word} />
                </h2>
                {word.plural ? (
                  <p className="mt-3 text-sm text-[var(--ds-muted)]">
                    {t(word.plural_notation ? "pluralNotation" : "plural")}:{" "}
                    {word.plural}
                  </p>
                ) : null}
                {word.pos !== "other" ? (
                  <span className="mt-3 inline-flex rounded-lg bg-[var(--surface-blue)] px-3 py-1 text-xs font-bold text-primary">
                    {t(`partsOfSpeech.${word.pos}`)}
                  </span>
                ) : null}
              </div>

              <p className="text-xs font-semibold text-[var(--ds-muted)] flex items-center gap-1.5">
                <Icon name="repeat" className="size-3.5" />
                Aylantirish uchun bosing (yoki Space)
              </p>
            </div>

            {/* BACK FACE */}
            <div className="absolute inset-0 flex flex-col items-center justify-between p-7 sm:p-10 text-center backface-hidden rotate-y-180 bg-[var(--card)]">
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ds-muted)]">
                  Tarjima & Misol
                </span>
                <span onClick={(e) => e.stopPropagation()}>
                  <AudioButton word={word} />
                </span>
              </div>

              <div className="my-auto w-full py-4">
                <div className="mx-auto mb-4 max-w-[140px]">
                  <WordPicture word={word} compact />
                </div>
                <p className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface-blue)] p-4 text-2xl font-extrabold text-[var(--text)] shadow-xs">
                  {word.translation_uz}
                </p>
                {word.example_de ? (
                  <blockquote className="mt-4 flex items-start justify-between gap-3 border-l-3 border-primary pl-4 text-left">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text)]">
                        {word.example_de}
                      </p>
                      {word.example_uz ? (
                        <p className="mt-1 text-xs text-[var(--ds-muted)]">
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
                <div className="mt-4" onClick={(e) => e.stopPropagation()}>
                  <PronounceCheck expected={german(word)} />
                </div>
              </div>

              <p className="text-xs font-semibold text-[var(--ds-muted)] flex items-center gap-1.5">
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
      className="surface p-5 sm:p-8"
    >
      <h2 className="text-sm font-semibold text-slate-600">
        {t(`prompt.${mode}`)}
      </h2>
      {mode === "listening" ? (
        <div className="mt-7">
          <AudioButton word={word} />
        </div>
      ) : gap ? (
        <p className="mt-6 break-words text-2xl leading-relaxed">
          {gap.before}
          <span
            className="mx-1 border-b-2 border-primary px-5"
            aria-label={t("gap")}
          >
            …
          </span>
          {gap.after}
        </p>
      ) : (
        <p className="mt-6 break-words text-2xl leading-snug font-bold">
          {mode === "multiple_choice_de_uz" ? (
            <GermanWord word={word} />
          ) : (
            word.translation_uz
          )}
        </p>
      )}
      {mode === "multiple_choice_de_uz" || mode === "multiple_choice_uz_de" ? (
        <div className="mt-7 grid gap-3">
          {choices.map((choice) => (
            <button
              key={choice}
              className="option-3d min-h-16 w-full p-4 text-left text-base font-bold flex items-center justify-between"
              disabled={busy}
              onClick={() => {
                playTactileClick();
                triggerHaptic();
                onAnswer(choice);
              }}
            >
              <span>
                {mode === "multiple_choice_uz_de" &&
                pool.some((w) => german(w) === choice) ? (
                  <GermanWord word={pool.find((w) => german(w) === choice)!} />
                ) : (
                  choice
                )}
              </span>
              <Icon name="arrow" className="size-4 opacity-40 shrink-0" />
            </button>
          ))}
        </div>
      ) : mode === "scramble" ? (
        <div className="mt-7">
          <output
            className="flex min-h-14 items-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface-blue)] p-3 text-2xl font-black text-primary tracking-wide shadow-xs"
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
      <p className="mt-4 text-sm font-semibold text-[var(--ds-muted)]" aria-live="polite">
        {wrong ? t("matchRetry") : t("matched", { count: matched.length })}
      </p>
    </section>
  );
}
