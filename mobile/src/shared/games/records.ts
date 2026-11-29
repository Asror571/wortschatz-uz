export type GameRecord = { correct: number; total: number };
export type GameRecords = Record<string, GameRecord>;
/** Device-local, account-scoped best accuracy. Invalid or legacy data is ignored. */
export const recordKey = (scope: string) =>
  `wortschatz.game-records.v1:${scope}`;
export function readRecords(raw: string | null): GameRecords {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, GameRecord] => {
        const item: unknown = entry[1];
        return (
          !!item &&
          typeof item === "object" &&
          "correct" in item &&
          "total" in item &&
          typeof item.correct === "number" &&
          Number.isInteger(item.correct) &&
          typeof item.total === "number" &&
          Number.isInteger(item.total) &&
          item.total > 0 &&
          item.correct >= 0 &&
          item.correct <= item.total
        );
      }),
    );
  } catch {
    return {};
  }
}
export function saveBest(
  records: GameRecords,
  mode: string,
  score: GameRecord,
): GameRecords {
  if (
    !Number.isInteger(score.total) ||
    score.total <= 0 ||
    !Number.isInteger(score.correct) ||
    score.correct < 0 ||
    score.correct > score.total
  )
    return records;
  const old = records[mode];
  return !old ||
    score.correct / score.total > old.correct / old.total ||
    (score.correct / score.total === old.correct / old.total &&
      score.total > old.total)
    ? { ...records, [mode]: score }
    : records;
}
