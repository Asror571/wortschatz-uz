import { tashkentDay } from "../srs";
export function currentStreak(
  activeDays: readonly string[],
  now: Date,
): number {
  const days = new Set(activeDays);
  const today = tashkentDay(now);
  let cursor = Date.parse(`${today}T00:00:00+05:00`);
  const day = (time: number) => tashkentDay(new Date(time));
  if (!days.has(today)) cursor -= 86400000;
  let streak = 0;
  while (days.has(day(cursor))) {
    streak++;
    cursor -= 86400000;
  }
  return streak;
}
