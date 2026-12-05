export interface DueReminderPayload {
  title: string;
  body: string;
  url: string;
  dueCount: number;
}

export function getLocalHourMinute(
  now: Date,
  timeZone = "Asia/Tashkent",
): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

/**
 * Pure trigger check for Web Push & Expo local notifications:
 * fires only when reminderTime is set, words are due (> 0),
 * and the current local HH:MM matches the user's reminder_time.
 */
export function shouldTriggerDueReminder(
  reminderTime: string | null | undefined,
  dueCount: number,
  now: Date,
  timeZone = "Asia/Tashkent",
): boolean {
  if (!reminderTime || dueCount <= 0) return false;
  return getLocalHourMinute(now, timeZone) === reminderTime.trim();
}

export function buildDueReminderPayload(dueCount: number): DueReminderPayload {
  return {
    title: "Takrorlash vaqti! ✨",
    body: `${dueCount} ta nemischa so‘z sizni kutmoqda. 3 daqiqa ajrating!`,
    url: "/words?mode=flashcard",
    dueCount,
  };
}
