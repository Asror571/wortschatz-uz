import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  buildLeagueBoard,
  capSuspiciousXpGain,
  computeWeeklyLeaderboardReset,
  evaluateNewAchievements,
  MAX_SUSPICIOUS_XP_PER_MINUTE,
  type LeaderboardEntry,
} from "@/packages/gamification";

describe("Phase 7 Achievements & Weekly Leaderboard", () => {
  it("evaluates code-driven achievement rules without duplicating already-unlocked badges", () => {
    const unlocked = evaluateNewAchievements(
      {
        streakDays: 7,
        learnedWordsCount: 105,
        articlesCorrectCount: 52,
        essaysSubmittedCount: 1,
        lessonsCompletedCount: 3,
        perfectLessonsCount: 1,
      },
      ["first_lesson"],
    );
    const slugs = unlocked.map((a) => a.slug);
    expect(slugs).toContain("streak_7");
    expect(slugs).toContain("words_100");
    expect(slugs).toContain("article_master");
    expect(slugs).toContain("first_essay");
    expect(slugs).toContain("perfect_100");
    expect(slugs).not.toContain("first_lesson");
  });

  it("caps suspicious XP/min spikes via anti-cheat guard", () => {
    const normal = capSuspiciousXpGain(25, 10);
    expect(normal).toEqual({ acceptedXp: 25, flaggedSuspicious: false });

    const spiked = capSuspiciousXpGain(50, MAX_SUSPICIOUS_XP_PER_MINUTE - 15);
    expect(spiked).toEqual({ acceptedXp: 15, flaggedSuspicious: true });
  });

  it("builds top-20 board with current user pinned and promotes top 3 on weekly reset", () => {
    const entries: LeaderboardEntry[] = Array.from({ length: 25 }, (_, i) => ({
      userId: `u-${i + 1}`,
      displayName: `Learner ${i + 1}`,
      league: "Bronza",
      weeklyXp: (25 - i) * 20,
    }));

    const board = buildLeagueBoard(entries, "Bronza", "u-23", 20);
    expect(board.top).toHaveLength(20);
    expect(board.pinnedUser?.userId).toBe("u-23");
    expect(board.pinnedUser?.rank).toBe(23);

    const reset = computeWeeklyLeaderboardReset(entries);
    expect(reset.every((e) => e.weeklyXp === 0)).toBe(true);
    expect(reset.filter((e) => e.league === "Kumush")).toHaveLength(3);
    expect(reset.filter((e) => e.league === "Bronza")).toHaveLength(22);
  });

  it("executes public.reset_weekly_leaderboard() accurately in PGLite", async () => {
    const db = new PGlite();
    try {
      const readSql = (rel: string) =>
        readFile(new URL(`../supabase/${rel}`, import.meta.url), "utf8");
      await db.exec(`
        create role anon nologin;
        create role authenticated nologin;
        create role service_role nologin bypassrls;
        create schema auth;
        create table auth.users (id uuid primary key, email text);
        create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
        grant usage on schema auth to anon, authenticated;
        grant usage on schema public to anon, authenticated;
      `);
      await db.exec(
        await readSql(
          "migrations/202612050006_phase7_leaderboard_and_account_delete.sql",
        ),
      );

      const ids = [
        "00000000-0000-4000-8000-000000000401",
        "00000000-0000-4000-8000-000000000402",
        "00000000-0000-4000-8000-000000000403",
        "00000000-0000-4000-8000-000000000404",
      ];
      for (let i = 0; i < ids.length; i++) {
        await db.exec(
          `insert into auth.users(id, email) values ('${ids[i]}', 'u${i}@lummeo.uz');`,
        );
        await db.exec(
          `insert into public.weekly_leaderboard(user_id, display_name, league, weekly_xp)
           values ('${ids[i]}', 'User ${i + 1}', 'Bronza', ${(4 - i) * 100});`,
        );
      }

      await db.query(`select public.reset_weekly_leaderboard()`);

      const rows = await db.query<{
        user_id: string;
        league: string;
        weekly_xp: number;
      }>(`select user_id, league, weekly_xp from public.weekly_leaderboard order by user_id`);

      expect(rows.rows.every((r) => r.weekly_xp === 0)).toBe(true);
      expect(rows.rows.filter((r) => r.league === "Kumush")).toHaveLength(3);
      expect(rows.rows.filter((r) => r.league === "Bronza")).toHaveLength(1);
    } finally {
      await db.close();
    }
  });
});
