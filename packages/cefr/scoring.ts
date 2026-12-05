import type { PlacementCefrLevel } from "./placement-engine";

export interface CefrScoreMappingRow {
  level: PlacementCefrLevel;
  minScore: number;
  maxScore: number;
  labelUz: string;
}

export const DEFAULT_CEFR_MAPPING: CefrScoreMappingRow[] = [
  { level: "A0", minScore: 0, maxScore: 24, labelUz: "A0 — Mutlaq boshlang‘ich" },
  { level: "A1", minScore: 25, maxScore: 49, labelUz: "A1 — Boshlang‘ich" },
  { level: "A2", minScore: 50, maxScore: 69, labelUz: "A2 — Asosiy daraja" },
  { level: "B1", minScore: 70, maxScore: 84, labelUz: "B1 — Mustaqil daraja" },
  { level: "B2", minScore: 85, maxScore: 100, labelUz: "B2 — Yuqori o‘rta daraja" },
];

export function mapScoreToEstimatedCefr(
  overallScore: number,
  table: CefrScoreMappingRow[] = DEFAULT_CEFR_MAPPING,
): CefrScoreMappingRow {
  const clamped = Math.max(0, Math.min(100, Math.round(overallScore)));
  for (const row of table) {
    if (clamped >= row.minScore && clamped <= row.maxScore) {
      return row;
    }
  }
  return table[0];
}

export interface DurationCheckResult {
  valid: boolean;
  elapsedSeconds: number;
  reason?: "expired" | "too_fast";
}

/**
 * Anti-cheat server-side time limit check:
 * ensures test was neither submitted past maxAllowedSeconds (+15s grace)
 * nor spoofed with impossible negative/0-second duration.
 */
export function validateTestDuration(
  startedAtMs: number,
  submittedAtMs: number,
  maxAllowedSeconds: number,
  minExpectedSeconds = 5,
): DurationCheckResult {
  const elapsedSeconds = Math.round((submittedAtMs - startedAtMs) / 1000);
  if (elapsedSeconds < minExpectedSeconds) {
    return { valid: false, elapsedSeconds, reason: "too_fast" };
  }
  if (elapsedSeconds > maxAllowedSeconds + 15) {
    return { valid: false, elapsedSeconds, reason: "expired" };
  }
  return { valid: true, elapsedSeconds };
}

export function generateCertificateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = () =>
    Array.from({ length: 4 }, () =>
      alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join("");
  return `LM-${part()}-${part()}`;
}
