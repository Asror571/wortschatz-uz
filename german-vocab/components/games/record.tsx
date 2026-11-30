"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { readRecords, recordKey, type GameRecord } from "@/lib/games/records";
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
