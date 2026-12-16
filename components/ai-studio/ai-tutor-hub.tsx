"use client";

import React, { useRef, useState } from "react";
import { Shell } from "@/components/learning/shell";
import {
  ROLEPLAY_OPENERS,
  type TutorReply,
  type TutorScenario,
} from "@/lib/tutor/tutor-engine";
import {
  Badge,
  Chip,
  Input,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

interface ChatTurn {
  id: string;
  role: "user" | "tutor";
  text?: string;
  reply?: TutorReply;
}

const STARTER_QUESTIONS = [
  "Nega ba’zi so‘zlarda die, ba’zilarida der ishlatiladi?",
  "Nemis tilida fe’l nega 2-o‘rinda turadi?",
  "nicht va kein orasidagi farq nima?",
  "nach va in die qachon ishlatiladi?",
];

export function AiTutorHub() {
  const [scenario, setScenario] = useState<TutorScenario>("grammar_qa");
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const turnSeqRef = useRef(0);

  function switchScenario(next: TutorScenario) {
    setScenario(next);
    setNotice(null);
    if (next === "grammar_qa") {
      setTurns([]);
    } else {
      const opener = ROLEPLAY_OPENERS[next];
      setTurns([
        {
          id: `open-${next}`,
          role: "tutor",
          reply: {
            replyDe: opener.greetingDe,
            replyUz: opener.greetingUz,
            explanationUz: opener.hintUz,
          },
        },
      ]);
    }
  }

  async function sendMessage(raw?: string) {
    const text = (raw ?? input).trim().slice(0, 600);
    if (text.length < 2 || busy) {
      if (text.length === 1) {
        setNotice("Savol yoki xabar kamida 2 ta belgidan iborat bo‘lishi kerak.");
      }
      return;
    }
    if (!raw) setInput("");
    setNotice(null);

    const historyPayload = turns
      .slice(-8)
      .map((turnItem) => ({
        role: turnItem.role,
        text: (
          turnItem.role === "user"
            ? turnItem.text ?? ""
            : [turnItem.reply?.replyDe, turnItem.reply?.explanationUz]
                .filter(Boolean)
                .join(" ")
        )
          .trim()
          .slice(0, 600),
      }))
      .filter((item) => item.text.length > 0);

    turnSeqRef.current += 1;
    const userTurn: ChatTurn = {
      id: `u-${turnSeqRef.current}`,
      role: "user",
      text,
    };
    setTurns((prev) => [...prev, userTurn]);
    setBusy(true);

    const rollbackUserTurn = () => {
      setTurns((prev) => prev.filter((item) => item.id !== userTurn.id));
      if (!raw) setInput(text);
    };

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario,
          message: text,
          history: historyPayload,
        }),
      });
      const data = await res.json();
      if (res.status === 429 && data.politeNoticeUz) {
        rollbackUserTurn();
        setNotice(data.politeNoticeUz);
        return;
      }
      if (!res.ok) {
        rollbackUserTurn();
        setNotice(data.error ?? "Javob olishda xatolik yuz berdi.");
        return;
      }
      turnSeqRef.current += 1;
      const tutorTurnId = `t-${turnSeqRef.current}`;
      setTurns((prev) => [
        ...prev,
        {
          id: tutorTurnId,
          role: "tutor",
          reply: data as TutorReply,
        },
      ]);
    } catch {
      rollbackUserTurn();
      setNotice("Internet aloqasini tekshirib qayta urinib ko‘ring.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-5 pb-28">
        {/* Header */}
        <div className="flex items-center gap-4 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4 sm:p-5 shadow-[var(--lm-shadow-card)]">
          <LumiMascot pose="cheer" size={56} className="shrink-0" />
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
              <span className="size-1.5 rounded-full bg-[var(--lm-amber)]" />
              24/7 Nemis tili ustozi
            </p>
            <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--lm-ink)]">
              AI Repetitor
            </h1>
            <p className="text-xs sm:text-sm text-[var(--lm-ink-secondary)]">
              Nemis grammatikasini o‘zbek tili bilan taqqoslab tushuntirish va
              jonli rolli suhbatlar
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["grammar_qa", "Grammatika savoli"],
              ["dokonda", "Do‘konda"],
              ["shifokorda", "Shifokorda"],
              ["ish_suhbati", "Ish suhbati"],
            ] as const
          ).map(([id, label]) => (
            <Chip
              key={id}
              selected={scenario === id}
              onClick={() => switchScenario(id)}
            >
              {label}
            </Chip>
          ))}
        </div>

        {/* Starter Question Chips (when grammar_qa is empty) */}
        {scenario === "grammar_qa" && turns.length === 0 && (
          <LummeoCard padding="md" className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
              Tezkor savollar (1 bosishda so‘rang)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3 text-left text-xs font-semibold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                >
                  {q}
                </button>
              ))}
            </div>
          </LummeoCard>
        )}

        {/* Conversation Feed */}
        {turns.length > 0 && (
          <div className="space-y-3">
            {turns.map((turn) =>
              turn.role === "user" ? (
                <div key={turn.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-[18px] bg-[var(--lm-primary)] px-4 py-2.5 text-sm font-semibold text-white">
                    {turn.text}
                  </div>
                </div>
              ) : (
                <LummeoCard key={turn.id} padding="md" className="space-y-2.5">
                  {turn.reply?.replyDe && (
                    <div className="flex items-start justify-between gap-2 rounded-[14px] bg-[var(--lm-surface-muted)] p-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                          {turn.reply.replyDe}
                        </p>
                        {turn.reply.replyUz && (
                          <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                            {turn.reply.replyUz}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label="Nemischa javobni eshitish"
                        onClick={() =>
                          playGermanAudio(turn.reply!.replyDe!, "normal")
                        }
                        className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                      >
                        <LummeoIcon name="volume" className="size-4" />
                      </button>
                    </div>
                  )}

                  {turn.reply?.correctionUz && (
                    <div className="rounded-xl border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] px-3 py-2 text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
                      {turn.reply.correctionUz}
                    </div>
                  )}

                  {turn.reply?.explanationUz && (
                    <div className="space-y-1">
                      <Badge tone="indigo">O‘zbekcha izoh</Badge>
                      <p className="text-sm leading-6 text-[var(--lm-ink)]">
                        {turn.reply.explanationUz}
                      </p>
                    </div>
                  )}
                </LummeoCard>
              ),
            )}
          </div>
        )}

        {notice && (
          <Toast
            tone="info"
            title={notice}
            onDismiss={() => setNotice(null)}
          />
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex items-center gap-2"
        >
          <div className="flex-1">
            <Input
              value={input}
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                scenario === "grammar_qa"
                  ? "Savolingizni o‘zbekcha yozing yoki nemischa gap kiriting..."
                  : "Nemis tilida javob yozing..."
              }
              aria-label="AI repetitorga xabar yozish"
            />
          </div>
          <LummeoButton type="submit" loading={busy} disabled={!input.trim()}>
            Yuborish
          </LummeoButton>
        </form>
      </div>
    </Shell>
  );
}
