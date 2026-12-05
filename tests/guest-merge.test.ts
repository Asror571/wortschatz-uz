import { describe, expect, it } from "vitest";
import {
  mergeGuestProgress,
  type GuestProgressSnapshot,
} from "@/lib/auth/guest-merge";

describe("mergeGuestProgress", () => {
  it("keeps max XP, union of learned words, and streak from latest active date", () => {
    const guest: GuestProgressSnapshot = {
      xp: 420,
      learnedWordIds: ["w-1", "w-2", "w-3"],
      streakDays: 5,
      longestStreakDays: 6,
      lastActiveDate: "2026-12-05",
    };
    const account: GuestProgressSnapshot = {
      xp: 310,
      learnedWordIds: ["w-2", "w-4"],
      streakDays: 2,
      longestStreakDays: 9,
      lastActiveDate: "2026-12-03",
    };

    const merged = mergeGuestProgress(guest, account);
    expect(merged.xp).toBe(420);
    expect(merged.learnedWordIds).toEqual(["w-2", "w-4", "w-1", "w-3"]);
    expect(merged.addedWordCount).toBe(2);
    expect(merged.streakDays).toBe(5);
    expect(merged.longestStreakDays).toBe(9);
    expect(merged.lastActiveDate).toBe("2026-12-05");
  });

  it("keeps account streak when account was active more recently", () => {
    const guest: GuestProgressSnapshot = {
      xp: 100,
      learnedWordIds: ["w-1"],
      streakDays: 10,
      longestStreakDays: 10,
      lastActiveDate: "2026-12-01",
    };
    const account: GuestProgressSnapshot = {
      xp: 500,
      learnedWordIds: ["w-1"],
      streakDays: 3,
      longestStreakDays: 4,
      lastActiveDate: "2026-12-05",
    };

    const merged = mergeGuestProgress(guest, account);
    expect(merged.xp).toBe(500);
    expect(merged.streakDays).toBe(3);
    expect(merged.longestStreakDays).toBe(10);
    expect(merged.lastActiveDate).toBe("2026-12-05");
    expect(merged.addedWordCount).toBe(0);
  });

  it("breaks equal-date ties by choosing max streak and clamping negative values", () => {
    const guest: GuestProgressSnapshot = {
      xp: -10,
      learnedWordIds: [],
      streakDays: 4,
      longestStreakDays: 4,
      lastActiveDate: "2026-12-05",
    };
    const account: GuestProgressSnapshot = {
      xp: 50,
      learnedWordIds: ["w-9"],
      streakDays: 7,
      longestStreakDays: 7,
      lastActiveDate: "2026-12-05",
    };

    const merged = mergeGuestProgress(guest, account);
    expect(merged.xp).toBe(50);
    expect(merged.streakDays).toBe(7);
    expect(merged.longestStreakDays).toBe(7);
    expect(merged.learnedWordIds).toEqual(["w-9"]);
  });
});
