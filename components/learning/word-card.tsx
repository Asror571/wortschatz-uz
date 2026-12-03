"use client";
import { useTranslations } from "next-intl";
import type { Word } from "@/lib/learning/schema";
import { AudioPlayer } from "@/components/audio/player";
import { SpeakButton } from "@/components/audio/speak-button";
import { PronounceCheck } from "@/components/audio/pronounce-check";

const articles = {
  der: { symbol: "■", className: "text-[var(--ds-der)]" },
  die: { symbol: "▲", className: "text-[var(--ds-die)]" },
  das: { symbol: "●", className: "text-[var(--ds-das)]" },
} as const;

export function GermanWord({ word }: { word: Word }) {
  const article = word.article ? articles[word.article] : null;
  return (
    <span lang="de">
      {article ? (
        <span className={article.className}>
          <span aria-hidden="true">{article.symbol} </span>
          {word.article}{" "}
        </span>
      ) : null}
      {word.lemma}
    </span>
  );
}

export function AudioButton({
  word,
  autoPlay = false,
}: {
  word: Word;
  autoPlay?: boolean;
}) {
  return <AudioPlayer word={word} autoPlay={autoPlay} />;
}

function genusPedagogyHint(word: Word): string | null {
  if (word.pos !== "noun" || !word.article) return null;
  const lower = word.lemma.toLowerCase();
  if (
    /(ung|heit|keit|schaft|tion|tät|ik)$/.test(lower) &&
    word.article === "die"
  ) {
    return "Qoida: -ung / -heit / -keit / -tion → die";
  }
  if (/(chen|lein|ment|tum)$/.test(lower) && word.article === "das") {
    return "Qoida: -chen / -lein / -ment → das";
  }
  if (/(ling|ismus|or)$/.test(lower) && word.article === "der") {
    return "Qoida: -ling / -ismus / -or → der";
  }
  if (word.article === "der") return "Maskulin (mujskoy rod)";
  if (word.article === "die") return "Feminin (jenskiy rod)";
  return "Neutrum (sredniy rod)";
}

export function WordCard({
  word,
  translation = true,
  autoPlay = false,
}: {
  word: Word;
  translation?: boolean;
  autoPlay?: boolean;
}) {
  const t = useTranslations("Study");
  const grammarHint = genusPedagogyHint(word);
  return (
    <article className="word-face relative flex min-h-[390px] sm:min-h-[420px] flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 text-center sm:p-8 shadow-sm">
      {/* TOP BAR: POS / WORD LABEL + GENUS + AUDIO */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex rounded-full bg-[var(--soft)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
          {word.pos !== "other" ? t(`partsOfSpeech.${word.pos}`) : t("word")}
        </span>
        <div className="flex items-center gap-2">
          {word.article ? (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-black uppercase text-white ${
                word.article === "der"
                  ? "bg-[var(--der)]"
                  : word.article === "die"
                    ? "bg-[var(--die)]"
                    : "bg-[var(--das)]"
              }`}
            >
              {word.article}
            </span>
          ) : null}
          <AudioButton word={word} autoPlay={autoPlay} />
        </div>
      </div>

      {/* CENTER HERO: GERMAN WORD + TRANSLATION + EXAMPLE */}
      <div className="my-auto w-full space-y-4 py-4">
        <div>
          <h2 className="break-words text-3xl sm:text-4xl leading-tight font-black tracking-tight text-[var(--text)]">
            <GermanWord word={word} />
          </h2>
          {word.plural || word.verb_forms || word.sg_only || word.pl_only ? (
            <p className="mt-2 text-xs font-bold text-[var(--muted)]">
              {word.plural
                ? `${t(word.plural_notation ? "pluralNotation" : "plural")}: ${word.plural}`
                : word.verb_forms
                  ? word.verb_forms
                  : word.sg_only
                    ? t("singularOnly")
                    : t("pluralOnly")}
            </p>
          ) : null}
          {grammarHint ? (
            <p className="mt-1 text-[11px] font-bold text-[var(--indigo)]">
              {grammarHint}
            </p>
          ) : null}
        </div>

        {translation ? (
          <>
            <p className="rounded-2xl border border-[#4F46E5]/20 bg-[var(--indigo-soft)] px-4 py-3.5 text-xl sm:text-2xl font-black text-[var(--indigo)]">
              {word.translation_uz}
            </p>
            {word.example_de ? (
              <blockquote className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 text-left">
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
          </>
        ) : null}
      </div>

      {/* BOTTOM: SLEEK CIRCULAR PRONUNCIATION MIC */}
      {translation ? (
        <div className="border-t border-[var(--line)] pt-3">
          <PronounceCheck
            expected={
              word.article ? `${word.article} ${word.lemma}` : word.lemma
            }
          />
        </div>
      ) : (
        <div />
      )}
    </article>
  );
}
