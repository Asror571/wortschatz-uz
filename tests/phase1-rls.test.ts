import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const userA = "00000000-0000-4000-8000-000000000101";
const userB = "00000000-0000-4000-8000-000000000102";

const readSql = (rel: string) =>
  readFile(new URL(`../supabase/${rel}`, import.meta.url), "utf8");

async function asUser<T = Record<string, unknown>>(
  sql: string,
  userId: string,
  role = "authenticated",
) {
  try {
    await db.exec(
      `set role ${role}; select set_config('request.jwt.claim.sub','${userId}',false);`,
    );
    return await db.query<T>(sql);
  } finally {
    await db.exec("reset role");
  }
}

describe("Phase 1 foundation schema & RLS", () => {
  beforeAll(async () => {
    await db.exec(`
      create role anon nologin;
      create role authenticated nologin;
      create role service_role nologin bypassrls;
      create schema auth;
      create table auth.users (
        id uuid primary key,
        email text,
        raw_app_meta_data jsonb default '{}',
        raw_user_meta_data jsonb default '{}'
      );
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;
      grant usage on schema public to anon, authenticated;
    `);
    await db.exec(await readSql("migrations/202611160001_initial.sql"));
    await db.exec(
      await readSql("migrations/202612050001_phase1_foundation_schema.sql"),
    );
    await db.exec(`
      grant select, insert, update, delete on all tables in schema public to authenticated;
      grant select on all tables in schema public to anon;
    `);
    await db.exec(await readSql("seed_phase1_placeholders.sql"));
    await db.exec(`
      insert into auth.users(id, email) values
        ('${userA}', 'a@lummeo.uz'),
        ('${userB}', 'b@lummeo.uz');
    `);
  });

  afterAll(async () => {
    await db.close();
  });

  it("enables RLS on every new Phase 1 table and adds is_placeholder to words", async () => {
    const col = await db.query<{ column_name: string }>(`
      select column_name from information_schema.columns
      where table_schema = 'public' and table_name = 'words' and column_name = 'is_placeholder'
    `);
    expect(col.rows).toHaveLength(1);

    const rls = await db.query<{ relname: string; relrowsecurity: boolean }>(`
      select relname, relrowsecurity from pg_class
      where relnamespace = 'public'::regnamespace
        and relname in (
          'profiles','word_translations','word_examples','word_grammar',
          'topics','topic_words','category_words','units','lessons',
          'lesson_words','lesson_activities','reading_texts','listening_items',
          'essay_topics','word_groups','group_words','lesson_progress',
          'streaks','achievements','user_achievements','essays',
          'feature_requests','feature_votes'
        )
    `);
    expect(rls.rows).toHaveLength(23);
    expect(rls.rows.every((r) => r.relrowsecurity)).toBe(true);
  });

  it("isolates user profiles, word_groups, streaks, and essays via RLS", async () => {
    await asUser(
      `insert into public.profiles(id, goal, cefr_level, daily_goal_minutes, onboarding_completed)
       values ('${userA}', 'cert', 'A1', 10, true)`,
      userA,
    );
    await asUser(
      `insert into public.word_groups(user_id, title) values ('${userA}', 'Mening fe’llarim')`,
      userA,
    );
    await asUser(
      `insert into public.streaks(user_id, current_days, longest_days) values ('${userA}', 4, 7)`,
      userA,
    );
    await asUser(
      `insert into public.essays(user_id, cefr_level, content_de, word_count)
       values ('${userA}', 'A1', 'Ich wohne in Taschkent.', 4)`,
      userA,
    );

    const aProfiles = await asUser(`select * from public.profiles`, userA);
    const bProfiles = await asUser(`select * from public.profiles`, userB);
    expect(aProfiles.rows).toHaveLength(1);
    expect(bProfiles.rows).toHaveLength(0);

    const bGroups = await asUser(`select * from public.word_groups`, userB);
    const bStreaks = await asUser(`select * from public.streaks`, userB);
    const bEssays = await asUser(`select * from public.essays`, userB);
    expect(bGroups.rows).toHaveLength(0);
    expect(bStreaks.rows).toHaveLength(0);
    expect(bEssays.rows).toHaveLength(0);
  });

  it("allows public read of seeded placeholder units and achievements", async () => {
    const units = await asUser(
      `select slug, is_placeholder from public.units`,
      userB,
      "anon",
    );
    const achievements = await asUser(
      `select slug, is_placeholder from public.achievements`,
      userB,
      "anon",
    );
    expect(units.rows.length).toBeGreaterThanOrEqual(2);
    expect(units.rows.every((r) => r.is_placeholder === true)).toBe(true);
    expect(achievements.rows.length).toBeGreaterThanOrEqual(3);
  });
});
