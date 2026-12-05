import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const userA = "00000000-0000-4000-8000-000000000201";
const userB = "00000000-0000-4000-8000-000000000202";
const wordId = "00000000-0000-4000-8000-000000000210";

const readSql = (rel: string) =>
  readFile(new URL(`../supabase/${rel}`, import.meta.url), "utf8");

async function asUser<T = Record<string, unknown>>(
  sql: string,
  userId: string,
) {
  try {
    await db.exec(
      `set role authenticated; select set_config('request.jwt.claim.sub','${userId}',false);`,
    );
    return await db.query<T>(sql);
  } finally {
    await db.exec("reset role");
  }
}

describe("Phase 4 Word Groups CRUD with RLS", () => {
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
      insert into auth.users(id, email) values ('${userA}', 'a@lummeo.uz'), ('${userB}', 'b@lummeo.uz');
      insert into public.words(id, lemma, article, pos, translation_uz, level, lektion, source)
      values ('${wordId}', 'Apfel', 'der', 'noun', 'olma', 'A1.1', 1, 'test');
    `);
  });

  afterAll(async () => {
    await db.close();
  });

  it("allows owner full CRUD on word_groups & group_words while isolating other users", async () => {
    // 1. User A creates a group
    const created = await asUser<{ id: string }>(
      `insert into public.word_groups(user_id, title, color)
       values ('${userA}', 'A1 Mevalar', '#4F46E5') returning id`,
      userA,
    );
    expect(created.rows).toHaveLength(1);
    const groupId = created.rows[0].id;

    // 2. User A adds a word to the group
    await asUser(
      `insert into public.group_words(group_id, word_id) values ('${groupId}', '${wordId}')`,
      userA,
    );

    // 3. User B cannot see User A's group or group_words
    const bGroups = await asUser(`select * from public.word_groups`, userB);
    const bGroupWords = await asUser(`select * from public.group_words`, userB);
    expect(bGroups.rows).toHaveLength(0);
    expect(bGroupWords.rows).toHaveLength(0);

    // 4. User B cannot insert into User A's group
    await expect(
      asUser(
        `insert into public.group_words(group_id, word_id) values ('${groupId}', '${wordId}')`,
        userB,
      ),
    ).rejects.toThrow();

    // 5. User A renames and updates color
    const updated = await asUser<{ title: string; color: string }>(
      `update public.word_groups set title = 'A1 Oziq-ovqat', color = '#22A06B'
       where id = '${groupId}' returning title, color`,
      userA,
    );
    expect(updated.rows[0]).toEqual({
      title: "A1 Oziq-ovqat",
      color: "#22A06B",
    });

    // 6. User B cannot delete User A's group
    await asUser(`delete from public.word_groups where id = '${groupId}'`, userB);
    const stillExists = await asUser(`select * from public.word_groups where id = '${groupId}'`, userA);
    expect(stillExists.rows).toHaveLength(1);

    // 7. User A deletes their own group (cascades group_words)
    await asUser(`delete from public.word_groups where id = '${groupId}'`, userA);
    const afterDelete = await asUser(`select * from public.word_groups`, userA);
    expect(afterDelete.rows).toHaveLength(0);
  });
});
