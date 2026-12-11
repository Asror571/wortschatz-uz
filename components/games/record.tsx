"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import {
  readRecords,
  recordKey,
  saveBest,
  type GameRecord,
} from "@/lib/games/records";
/** Persists a game's best accuracy and notifies mounted <GameBest> chips. Storage errors never block play. */
export function recordBest(
  scope: string,
  mode: string,
  correct: number,
  total: number,
) {
  try {
    const key = recordKey(scope);
    localStorage.setItem(
      key,
      JSON.stringify(
        saveBest(readRecords(localStorage.getItem(key)), mode, {
          correct,
          total,
        }),
      ),
    );
    window.dispatchEvent(new Event("game-record"));
  } catch {
    /* A record is optional; restricted storage never blocks play. */
  }
  if (scope !== "guest" && total > 0) {
    // Admin-visible activity only — no XP, no SRS. Fire-and-forget, failures ignored.
    void fetch("/api/games/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, correct, total }),
    }).catch(() => {});
  }
}
export function GameBest({ mode }: { mode: string }) {
  const t = useTranslations("Screens");
  const { catalog } = useLearning();
  const scope = catalog?.user?.id ?? "guest";
  const [best, setBest] = useState<{
    scope: string;
    score: GameRecord | null;
  } | null>(null);
  useEffect(() => {
    function read() {
      try {
        setBest({
          scope,
          score:
            readRecords(localStorage.getItem(recordKey(scope)))[mode] ?? null,
        });
      } catch {
        setBest(null);
      }
    }
    read();
    window.addEventListener("game-record", read);
    return () => window.removeEventListener("game-record", read);
  }, [scope, mode]);
  const score = best?.scope === scope ? best.score : null;
  return (
    <p className="text-xs text-[var(--ds-muted)]">
      {score ? t("best", score) : t("record")}
    </p>
  );
}
