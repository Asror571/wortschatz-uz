"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import type { SavedSearchWord } from "@/lib/search/saved-words-store";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import {
  ArticleChip,
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

interface HistoryStep {
  index: number;
  wordId: string;
  known: boolean;
}

export function FlashcardMode({
  words,
  onReview,
  onClose,
}: {
  words: SavedSearchWord[];
  onReview: (wordId: string, known: boolean) => void;
  onClose: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [knownCount, setKnownCount] = useState(0);
  const committedRef = useRef(false);

  const current = words[index];
  const finished = index >= words.length;

  function flushCommittedReviews(steps: HistoryStep[]) {
    if (committedRef.current || steps.length === 0) return;
    committedRef.current = true;
    for (const step of steps) {
      onReview(step.wordId, step.known);
    }
    const finalKnown = steps.filter((s) => s.known).length;
    recordLearningActivity({
      xpEarned: Math.min(25, 5 + finalKnown * 2),
      lessonIncrement: 0,
    });
  }

  function grade(known: boolean) {
    if (!current) return;
    const nextHistory = [...history, { index, wordId: current.id, known }];
    setHistory(nextHistory);
    if (known) setKnownCount((c) => c + 1);
    setFlipped(false);
    const nextIdx = index + 1;
    setIndex(nextIdx);
    if (nextIdx >= words.length) {
      flushCommittedReviews(nextHistory);
    }
  }

  function undo() {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((prev) => prev.slice(0, -1));
    if (last.known) setKnownCount((c) => Math.max(0, c - 1));
    setIndex(last.index);
    setFlipped(false);
  }

  function handleExit() {
    flushCommittedReviews(history);
    onClose();
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > 80) {
      grade(true);
    } else if (info.offset.x < -80) {
      grade(false);
    }
  }

  if (finished) {
    return (
      <LummeoCard padding="lg" className="flex flex-col items-center text-center space-y-4">
        <LumiMascot pose="trophy" size={108} />
        <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
          Takrorlash yakunlandi!
        </h2>
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          {words.length} ta kartochkadan <strong>{knownCount}</strong> tasini
          bildingiz. Takrorlash jadvali yangilandi.
        </p>
        <LummeoButton size="lg" fullWidth onClick={onClose}>
          So‘zlarimga qaytish
        </LummeoButton>
      </LummeoCard>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleExit}
          className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
        >
          ← Ortga
        </button>
        <span className="font-mono text-xs font-bold text-[var(--lm-ink-muted)]">
          {index + 1} / {words.length}
        </span>
        <button
          type="button"
          disabled={history.length === 0}
          onClick={undo}
          className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-[var(--lm-primary)] disabled:opacity-40 cursor-pointer"
        >
          ↩ Bekor qilish
        </button>
      </div>

      <ProgressBar
        value={((index + 1) / Math.max(1, words.length)) * 100}
        tone="primary"
      />

      <p className="text-center text-xs text-[var(--lm-ink-muted)]">
        Kartani bosing (aylantirish) · O‘ngga suring = Bilaman · Chapga = Yana
      </p>

      {/* 3D Flip + Drag Swipe Card */}
      <motion.div
        key={current.id}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={handleDragEnd}
        style={{ perspective: 1000 }}
        className="cursor-grab active:cursor-grabbing"
      >
        <motion.div
          onClick={() => setFlipped((f) => !f)}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{
            duration: prefersReduced ? 0 : 0.35,
            ease: [0.2, 0.8, 0.2, 1],
          }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative min-h-[260px] w-full"
        >
          {/* Front (German) */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-6 text-center shadow-[var(--lm-shadow-floating)]"
          >
            {current.article ? (
              <ArticleChip article={current.article} size="lg" />
            ) : null}
            <h3 className="mt-3 font-display text-3xl font-bold text-[var(--lm-ink)]">
              {current.lemma}
            </h3>
            {current.ipa ? (
              <p className="mt-1 font-mono text-xs text-[var(--lm-ink-muted)]">
                {current.ipa}
              </p>
            ) : null}
            <div className="mt-4 flex gap-2">
              <Badge tone="neutral">{current.cefr}</Badge>
              <Badge tone="indigo">
                {current.mastered ? "Yodlangan" : "Takrorlash"}
              </Badge>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playGermanAudio(
                  current.article
                    ? `${current.article} ${current.lemma}`
                    : current.lemma,
                  "normal",
                );
              }}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-4 text-sm font-bold text-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon name="volume" className="size-4" />
              Eshitish
            </button>
          </div>

          {/* Back (Uzbek translation) */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-[24px] border-2 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] p-6 text-center shadow-[var(--lm-shadow-floating)]"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
              O‘zbekcha ma’nosi
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-[var(--lm-ink)]">
              {current.translationUz}
            </h3>
            <p className="mt-3 text-xs text-[var(--lm-ink-secondary)]">
              {current.article ? `${current.article} ` : ""}
              {current.lemma} · {current.pos}
            </p>
          </div>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <LummeoButton
          variant="destructive"
          size="lg"
          onClick={() => grade(false)}
        >
          Yana takrorlash
        </LummeoButton>
        <LummeoButton
          variant="primary"
          size="lg"
          onClick={() => grade(true)}
        >
          <LummeoIcon name="check" className="size-4" />
          Bilaman
        </LummeoButton>
      </div>
    </div>
  );
}
