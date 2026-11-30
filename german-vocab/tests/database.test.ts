import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect } from "vitest";
const db = new PGlite();
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const word = "00000000-0000-4000-8000-000000000010";
const draft = "00000000-0000-4000-8000-000000000011";
const migration = (name: string) =>
  readFile(new URL(`../supabase/migrations/${name}`, import.meta.url), "utf8");
async function asUser(sql: string, id = a, role = "authenticated") {
  try {
    await db.exec(
      `set role ${role}; select set_config('request.jwt.claim.sub','${id}',false);`,
    );
    return await db.query(sql);
  } finally {
    await db.exec("reset role");
  }
}
beforeAll(async () => {
  // Supabase-owned schemas are represented minimally; all application SQL is executed unchanged.
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text,raw_app_meta_data jsonb default '{}',raw_user_meta_data jsonb default '{}');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema storage to anon,authenticated;grant select,insert,update,delete on storage.objects to anon,authenticated;`);
  await db.exec(await migration("202611160001_initial.sql"));
  await db.exec(await migration("202611160002_storage.sql"));
  await db.exec(await migration("202611160003_learner_core.sql"));
  await db.exec(await migration("202611160004_article_games.sql"));
  await db.exec(await migration("202611160005_internal_pilot.sql"));
  await db.exec(await migration("202611170006_supplemental_sources.sql"));
  await db.exec(await migration("202611170007_onboarding.sql"));
  await db.exec(await migration("202611170008_topic_learning.sql"));
  await db.exec(await migration("202611170009_saved_words.sql"));
  await db.exec(await migration("202611170010_preferences.sql"));
  await db.exec(await migration("202611170011_preferences_validation.sql"));
  await db.exec(
    await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"),
  );
  await db.exec(
    await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"),
  );
  await db.exec(`insert into auth.users(id) values('${a}'),('${b}');
 update public.users set auth_provider='local_pilot' where id in ('${a}','${b}');
 insert into public.words(id,lemma,article,pos,translation_uz,lektion,source,license_status,status,reviewed_by,reviewed_at,audio_word_url) values('${word}','Tisch','der','noun','stol',1,'TEST FIXTURE — never imported','internal_only','published','${a}',now(),'test.mp3');
 insert into public.words(id,lemma,pos,translation_uz,lektion,source) values('${draft}','Tisch','noun','stol',1,'TEST FIXTURE — never imported');
 insert into public.user_word_state(user_id,word_id) values('${a}','${word}'),('${b}','${word}');
 insert into public.user_article_state(user_id,word_id) values('${a}','${word}'),('${b}','${word}');
 insert into public.daily_stats(user_id) values('${a}'),('${b}');
 insert into storage.objects(bucket_id,name) values('vocabulary-audio','test.mp3'),('vocabulary-audio','unpublished.mp3');`);
  await db.exec(await migration("202611190012_sm2.sql"));
  await db.exec(await migration("202611190013_review_evidence.sql"));
  await db.exec(await migration("202611200014_mobile_profile.sql"));
  await db.exec(await migration("202611200015_native_article_bridge.sql"));
});
afterAll(() => db.close());
it("runs metadata seed idempotently and defaults vocabulary to internal_only", async () => {
  expect(
    (
      await db.query<{ count: number }>(
        "select count(*)::int as count from public.categories",
      )
    ).rows[0].count,
  ).toBe(26);
  expect(
    (
      await db.query<{ license_status: string }>(
        `select license_status from public.words where id='${draft}'`,
      )
    ).rows[0].license_status,
  ).toBe("internal_only");
});
it("enables RLS on every public table", async () => {
  expect(
    (
      await db.query(
        "select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity",
      )
    ).rows,
  ).toHaveLength(0);
});
it("anonymous visitors cannot read internal-only published content or its audio", async () => {
  expect(
    (await asUser("select * from public.words", "", "anon")).rows,
  ).toHaveLength(0);
  expect(
    (await asUser("select * from storage.objects", "", "anon")).rows,
  ).toHaveLength(0);
  expect(
    (await asUser("select * from public.word_proposals")).rows,
  ).toHaveLength(0);
});
it("isolates both SRS tables and statistics", async () => {
  for (const table of [
    "user_word_state",
    "user_article_state",
    "daily_stats",
  ]) {
    const result = await asUser(`select user_id from public.${table}`);
    expect(result.rows).toEqual([{ user_id: a }]);
  }
});
it("rejects cross-user SRS writes", async () => {
  await expect(
    asUser(
      `insert into public.user_word_state(user_id,word_id) values('${b}','${draft}')`,
    ),
  ).rejects.toThrow();
  await expect(
    asUser(
      `update public.user_word_state set box=3 where user_id='${b}' returning *`,
    ),
  ).rejects.toThrow();
});
it("blocks self-promotion and spoofing profile providers", async () => {
  await expect(
    asUser("update public.users set role='admin'"),
  ).rejects.toThrow();
  await expect(
    asUser("update public.users set telegram_id=123"),
  ).rejects.toThrow();
  expect(
    (
      await asUser(
        "update public.users set display_name='Learner' returning id",
      )
    ).rows,
  ).toEqual([{ id: a }]);
});
it("blocks learner publishing, proposals, rule edits, XP and badge forgery", async () => {
  expect(
    (
      await asUser(
        `update public.words set status='published' where id='${draft}' returning *`,
      )
    ).rows,
  ).toHaveLength(0);
  for (const sql of [
    `insert into public.word_proposals(word_id) values('${word}')`,
    `insert into public.daily_stats(user_id,date,xp) values('${a}','2026-01-01',999)`,
    `insert into public.article_rules(kind,pattern,article,explanation_uz) values('suffix','test','der','test')`,
  ])
    await expect(asUser(sql)).rejects.toThrow();
});
it("uses Asia/Tashkent calendar defaults", async () => {
  expect(
    (
      await db.query<{ date: string }>(
        `select date::text from public.daily_stats where user_id='${a}'`,
      )
    ).rows[0].date,
  ).toBe(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tashkent",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date()),
  );
});
it("enforces review workflow, publication constraints and audit attribution", async () => {
  await db.exec(`update public.users set role='editor' where id='${a}'`);
  await expect(
    asUser(`update public.words set status='approved' where id='${draft}'`),
  ).rejects.toThrow();
  await db.exec(`update public.users set role='reviewer' where id='${a}'`);
  await asUser(`update public.words set status='approved' where id='${draft}'`);
  await expect(
    asUser(`update public.words set status='published' where id='${draft}'`),
  ).rejects.toThrow();
  await db.exec(`update public.users set role='admin' where id='${a}'`);
  await expect(
    asUser(`update public.words set status='published' where id='${draft}'`),
  ).rejects.toThrow();
  await asUser(`update public.words set status='approved' where id='${word}'`);
  await asUser(`update public.words set status='published' where id='${word}'`);
  await asUser(
    `update public.words set note_uz='Review required' where id='${word}'`,
  );
  expect(
    (
      await db.query<{ status: string }>(
        `select status from public.words where id='${word}'`,
      )
    ).rows[0].status,
  ).toBe("needs_review");
  expect(
    (await asUser("select * from public.audit_log")).rows.length,
  ).toBeGreaterThan(0);
  await expect(asUser("delete from public.audit_log")).rejects.toThrow();
  await db.exec(`update public.users set role='learner' where id='${a}'`);
});

it("isolates reports and logs, and rejects forged report status", async () => {
  await db.exec(
    `update public.words set status='published',reviewed_by='${a}',reviewed_at=now() where id='${word}'`,
  );
  await db.exec(
    `insert into public.review_log(user_id,word_id,mode,correct) values('${b}','${word}','typing',true)`,
  );
  expect((await asUser("select * from public.review_log")).rows).toHaveLength(
    0,
  );
  await asUser(
    `insert into public.reports(user_id,word_id,reason) values('${b}','${word}','translation')`,
    b,
  );
  expect((await asUser("select * from public.reports")).rows).toHaveLength(0);
  await expect(
    asUser(
      `insert into public.reports(user_id,word_id,reason,status) values('${a}','${word}','article','fixed')`,
    ),
  ).rejects.toThrow();
});
it("proposals revoke publication without altering original translation", async () => {
  await db.exec(`update public.users set role='admin' where id='${a}'`);
  await asUser(`update public.words set status='published' where id='${word}'`);
  await asUser(
    `insert into public.word_proposals(word_id,translation_uz_proposal) values('${word}','TEST PROPOSAL')`,
  );
  const rows = (
    await db.query<{ status: string; translation_uz: string }>(
      `select status,translation_uz from public.words where id='${word}'`,
    )
  ).rows;
  expect(rows[0]).toEqual({ status: "needs_review", translation_uz: "stol" });
  await db.exec(`update public.users set role='learner' where id='${a}'`);
  expect(
    (await asUser("select * from public.word_proposals")).rows,
  ).toHaveLength(0);
});

it("blocks browser RPC calls and direct progress/log tampering", async () => {
  await expect(
    asUser("select public.consume_rate_limit('forged',10,60)"),
  ).rejects.toThrow();
  await expect(
    asUser(
      `insert into public.review_log(user_id,word_id,mode,correct) values('${a}','${word}','typing',true)`,
    ),
  ).rejects.toThrow();
  await expect(
    asUser(`update public.user_word_state set box=5 where user_id='${a}'`),
  ).rejects.toThrow();
});
it("enforces durable rate limits and resets expired windows", async () => {
  for (let i = 0; i < 3; i++)
    expect(
      (
        await db.query<{ allowed: boolean }>(
          "select public.consume_rate_limit('test-limit',2,60) as allowed",
        )
      ).rows[0].allowed,
    ).toBe(i < 2);
  await db.exec(
    "update public.auth_rate_limits set window_at=now()-interval '61 seconds' where key='test-limit'",
  );
  expect(
    (
      await db.query<{ allowed: boolean }>(
        "select public.consume_rate_limit('test-limit',2,60) as allowed",
      )
    ).rows[0].allowed,
  ).toBe(true);
});
it("commits SRS/log/stats atomically, rejects stale revisions and deduplicates retries", async () => {
  await db.exec(
    `update public.words set status='published',reviewed_at=now() where id='${word}'`,
  );
  const now = new Date().toISOString();
  const state = {
    box: 2,
    due_at: now,
    correct_streak: 1,
    lapses: 0,
    first_seen_at: now,
    mastered: false,
  };
  const params = [
    a,
    word,
    "20000000-0000-4000-8000-000000000001",
    "typing",
    true,
    1000,
    now,
    0,
    JSON.stringify(state),
    "account",
  ];
  const sql =
    "select public.commit_word_review($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) as status";
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "saved",
  );
  const stats = await db.query("select * from public.daily_stats");
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "duplicate",
  );
  expect((await db.query("select * from public.daily_stats")).rows).toEqual(
    stats.rows,
  );
  expect(
    (
      await db.query<{ status: string }>(sql, [
        ...params.slice(0, 2),
        "20000000-0000-4000-8000-000000000002",
        ...params.slice(3),
      ])
    ).rows[0].status,
  ).toBe("conflict");
  // Invalid state fails before log/stats can be incremented.
  const invalid = [...params];
  invalid[2] = "20000000-0000-4000-8000-000000000003";
  invalid[7] = 1;
  invalid[8] = JSON.stringify({ ...state, box: 6 });
  await expect(db.query(sql, invalid)).rejects.toThrow();
  expect((await db.query("select * from public.daily_stats")).rows).toEqual(
    stats.rows,
  );
  await db.exec(
    `update public.daily_stats set reviews=100 where user_id='${a}'`,
  );
  const limit = [...params];
  limit[2] = "20000000-0000-4000-8000-000000000004";
  limit[7] = 1;
  expect((await db.query<{ status: string }>(sql, limit)).rows[0].status).toBe(
    "daily_limit",
  );
});
it("restricts guests to published lesson 1 even through direct database reads", async () => {
  await db.exec(
    `insert into public.words(lemma,article,pos,translation_uz,lektion,source,status,reviewed_at,audio_word_url) values('Tisch','der','noun','stol',2,'TEST ONLY','published',now(),'test2.mp3')`,
  );
  expect(
    (await asUser("select * from public.words where lektion=2", "", "anon"))
      .rows,
  ).toHaveLength(0);
  expect(
    (await asUser("select * from public.words where lektion=2")).rows,
  ).toHaveLength(1);
});

it("keeps the new-word goal separate from the 100-review cap", async () => {
  const fresh = "00000000-0000-4000-8000-000000000012";
  await db.exec(`insert into public.words(id,lemma,article,pos,translation_uz,lektion,source,status,reviewed_at,audio_word_url) values('${fresh}','Tisch','der','noun','stol',1,'TEST ONLY','published',now(),'fresh.mp3');
 update public.daily_stats set new_words=0,reviews=100 where user_id='${a}';`);
  const now = new Date().toISOString();
  const state = {
    box: 2,
    due_at: now,
    correct_streak: 1,
    lapses: 0,
    first_seen_at: now,
    mastered: false,
  };
  const sql =
    "select public.commit_word_review($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) as status";
  const params = [
    a,
    fresh,
    "20000000-0000-4000-8000-000000000005",
    "typing",
    true,
    1000,
    now,
    -1,
    JSON.stringify(state),
    "account",
  ];
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "saved",
  );
  // Its follow-up is a review, and the review budget is still exhausted.
  params[2] = "20000000-0000-4000-8000-000000000006";
  params[7] = 0;
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "daily_limit",
  );
});

it("protects article state, game sessions and rule publication from learner writes", async () => {
  await expect(
    asUser(`update public.user_article_state set box=5 where user_id='${a}'`),
  ).rejects.toThrow();
  await expect(
    asUser(
      `insert into public.article_game_sessions(user_id,mode,word_ids) values('${a}','article_baskets',array['${word}']::uuid[])`,
    ),
  ).rejects.toThrow();
  await expect(
    asUser(
      `select public.commit_article_answer('${a}',null,0,'${word}',gen_random_uuid(),'article_sprint',true,1000,now(),0,'{}',10,'guest')`,
    ),
  ).rejects.toThrow();
});
it("article rules need review, publishing authority and re-review after edits", async () => {
  const ruleId = "73000000-0000-4000-8000-000000000001";
  await db.exec(
    `insert into public.article_rules(id,kind,pattern,article,explanation_uz) values('${ruleId}','suffix','-tion','die','die: -tion');update public.users set role='editor' where id='${a}';`,
  );
  await expect(
    asUser(
      `update public.article_rules set status='approved' where id='${ruleId}'`,
    ),
  ).rejects.toThrow();
  await db.exec(`update public.users set role='reviewer' where id='${a}'`);
  await asUser(
    `update public.article_rules set status='approved' where id='${ruleId}'`,
  );
  await expect(
    asUser(
      `update public.article_rules set status='published' where id='${ruleId}'`,
    ),
  ).rejects.toThrow();
  await db.exec(`update public.users set role='admin' where id='${a}'`);
  await asUser(
    `update public.article_rules set status='published' where id='${ruleId}'`,
  );
  expect(
    (await asUser(`select id from public.article_rules`, "", "anon")).rows,
  ).toHaveLength(1);
  await asUser(
    `update public.article_rules set explanation_uz='die: -ung, -heit, -keit, -schaft, -tion, -ität, -ik.' where id='${ruleId}'`,
  );
  expect(
    (await asUser(`select id from public.article_rules`, "", "anon")).rows,
  ).toHaveLength(0);
  await db.exec(`update public.users set role='learner' where id='${a}'`);
});
it("article transactions isolate SRS, reject early memory/expired sprint, and deduplicate", async () => {
  const session = "74000000-0000-4000-8000-000000000001";
  const start = new Date().toISOString();
  await db.exec(`update public.words set status='published',reviewed_at=now() where id='${word}';
 insert into public.article_game_sessions(id,user_id,mode,word_ids,started_at,ends_at) values('${session}','${a}','article_sprint',array['${word}']::uuid[],'${start}','${start}'::timestamptz+interval '60 seconds');`);
  const before = (
    await db.query(`select * from public.user_word_state where user_id='${a}'`)
  ).rows;
  const state = {
    box: 1,
    due_at: start,
    correct_streak: 0,
    lapses: 1,
    first_seen_at: start,
    mastered: false,
  };
  const params = [
    a,
    session,
    0,
    word,
    "75000000-0000-4000-8000-000000000001",
    "article_sprint",
    false,
    1000,
    start,
    0,
    JSON.stringify(state),
    0,
    "account",
  ];
  const sql =
    "select public.commit_article_answer($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as status";
  const invalidState = [...params];
  invalidState[10] = JSON.stringify({ ...state, box: 6 });
  await expect(db.query(sql, invalidState)).rejects.toThrow();
  expect(
    (
      await db.query<{ revision: number }>(
        `select revision from public.article_game_sessions where id='${session}'`,
      )
    ).rows[0].revision,
  ).toBe(0);
  const wrongOwner = [...params];
  wrongOwner[0] = b;
  expect(
    (await db.query<{ status: string }>(sql, wrongOwner)).rows[0].status,
  ).toBe("invalid");
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "saved",
  );
  expect(
    (
      await db.query(
        `select * from public.user_word_state where user_id='${a}'`,
      )
    ).rows,
  ).toEqual(before);
  expect(
    (
      await db.query<{ box: number; lapses: number }>(
        `select box,lapses from public.user_article_state where user_id='${a}' and word_id='${word}'`,
      )
    ).rows[0],
  ).toEqual({ box: 1, lapses: 1 });
  expect((await db.query<{ status: string }>(sql, params)).rows[0].status).toBe(
    "duplicate",
  );
  const expired = [...params];
  expired[4] = "75000000-0000-4000-8000-000000000002";
  expired[2] = 1;
  expired[8] = new Date(Date.parse(start) + 60000).toISOString();
  expired[9] = 1;
  expect(
    (await db.query<{ status: string }>(sql, expired)).rows[0].status,
  ).toBe("expired");
  const memory = "74000000-0000-4000-8000-000000000002";
  await db.exec(
    `insert into public.article_game_sessions(id,user_id,mode,word_ids,started_at,reveal_until) values('${memory}','${a}','article_memory',array['${word}']::uuid[],'${start}','${start}'::timestamptz+interval '3 seconds')`,
  );
  const early = [...params];
  early[1] = memory;
  early[4] = "75000000-0000-4000-8000-000000000003";
  early[5] = "article_memory";
  early[9] = 1;
  expect((await db.query<{ status: string }>(sql, early)).rows[0].status).toBe(
    "revealing",
  );
  early[8] = new Date(Date.parse(start) + 3000).toISOString();
  expect((await db.query<{ status: string }>(sql, early)).rows[0].status).toBe(
    "saved",
  );
  expect(
    (await asUser("select id from public.article_game_sessions", b)).rows,
  ).toHaveLength(0);
});

it("opens only published internal data for server-provisioned local pilot users", async () => {
  const pilot = (await asUser("select id from public.words")).rows;
  expect(pilot.length).toBeGreaterThan(0);
  await db.exec(
    `update public.users set auth_provider='google' where id='${b}'`,
  );
  expect((await asUser("select id from public.words", b)).rows).toHaveLength(0);
  await expect(
    asUser("update public.users set auth_provider='local_pilot'", b),
  ).rejects.toThrow();
  await db.exec(
    `update public.users set auth_provider='local_pilot' where id='${b}'`,
  );
  const id = "82000000-0000-4000-8000-000000000001";
  await db.exec(
    `insert into public.words(id,lemma,article,pos,translation_uz,lektion,source,status,license_status,reviewed_at,publication_basis) values('${id}','Tisch','der','noun','stol',1,'TEST ONLY','published','internal_only',now(),'owner_requested_internal_pilot')`,
  );
  expect(
    (await asUser(`select id from public.words where id='${id}'`)).rows,
  ).toHaveLength(1);
  expect(
    (await asUser(`select id from public.words where id='${id}'`, "", "anon"))
      .rows,
  ).toHaveLength(0);
  await expect(
    db.exec(
      `update public.words set license_status='cleared' where id='${id}'`,
    ),
  ).rejects.toThrow();
});

it("keeps supplemental attribution and allows no fabricated PDF lesson while retaining RLS", async () => {
  await db.exec("begin");
  try {
    await db.exec(
      `insert into public.words(id,lemma,article,pos,translation_uz,lektion,source,source_url,source_revision,source_license,license_status,status,publication_basis,reviewed_at) values('00000000-0000-4000-8000-000000000019','TEST SOURCE FIXTURE','das','noun','TEST FIXTURE',null,'Wiktionary test fixture','https://de.wiktionary.org/wiki/TEST','1','CC-BY-SA-4.0','internal_only','published','owner_requested_internal_pilot',now());`,
    );
    const allowed = await asUser(
      "select lektion,source_license from public.words where id='00000000-0000-4000-8000-000000000019'",
    );
    expect(allowed.rows).toEqual([
      { lektion: null, source_license: "CC-BY-SA-4.0" },
    ]);
    const hidden = await asUser(
      "select id from public.words where id='00000000-0000-4000-8000-000000000019'",
      "",
      "anon",
    );
    expect(hidden.rows).toEqual([]);
  } finally {
    await db.exec("rollback");
  }
});

it("saves only the current learner profile and its actual goal atomically", async () => {
  await db.exec("begin");
  try {
    await asUser(
      "select public.save_learning_profile('exam','A2',5,'{}'::uuid[])",
    );
    expect(
      (
        await asUser(
          "select purpose,level,daily_goal from public.learning_profiles",
        )
      ).rows,
    ).toEqual([{ purpose: "exam", level: "A2", daily_goal: 5 }]);
    expect(
      (await asUser("select settings->>'daily_goal' as goal from public.users"))
        .rows,
    ).toEqual([{ goal: "5" }]);
    expect(
      (await asUser("select * from public.learning_profiles", b)).rows,
    ).toEqual([]);
  } finally {
    await db.exec("rollback");
  }
});
it("rejects nonexistent favorite topics without changing a goal", async () => {
  await expect(
    asUser(
      "select public.save_learning_profile('exam','A2',20,array['ffffffff-ffff-4fff-8fff-ffffffffffff']::uuid[])",
    ),
  ).rejects.toThrow();
  expect(
    (await asUser("select settings->>'daily_goal' as goal from public.users"))
      .rows,
  ).toEqual([{ goal: "10" }]);
  await expect(
    asUser(
      "select public.save_learning_profile('exam','A2',20,'{}'::uuid[])",
      "",
      "anon",
    ),
  ).rejects.toThrow();
});
it("seeds all thirty owner topics idempotently without publishing their draft vocabulary", async () => {
  const source = await readFile(
    new URL("../supabase/seed-owner-topics.sql", import.meta.url),
    "utf8",
  );
  await db.exec(source);
  await db.exec(source);
  expect(
    (
      await db.query<{ count: number }>(
        "select count(*)::int as count from public.categories where slug like 'owner-topic-%'",
      )
    ).rows[0].count,
  ).toBe(30);
  expect(
    (
      await db.query<{ count: number }>(
        "select count(*)::int as count from public.words where source='owner_provided_topics_v1'",
      )
    ).rows[0].count,
  ).toBe(0);
});

it("retains source plural notation and ordered topic membership under internal RLS", async () => {
  await db.exec("begin");
  try {
    await db.exec(`insert into public.words(id,lemma,article,pos,plural,plural_notation,translation_uz,lektion,source,license_status,status,publication_basis,reviewed_at) values('00000000-0000-4000-8000-000000000021','OWNER TEST FIXTURE','das','noun','-daten',true,'TEST ONLY',null,'owner_provided_topics_v1','internal_only','published','owner_requested_internal_pilot',now());
 insert into public.word_categories(word_id,category_id,sort_order) select '00000000-0000-4000-8000-000000000021',id,7 from public.categories order by sort_order limit 1;`);
    expect(
      (
        await asUser(
          "select plural,plural_notation from public.words where id='00000000-0000-4000-8000-000000000021'",
        )
      ).rows,
    ).toEqual([{ plural: "-daten", plural_notation: true }]);
    expect(
      (
        await asUser(
          "select id from public.words where id='00000000-0000-4000-8000-000000000021'",
          "",
          "anon",
        )
      ).rows,
    ).toEqual([]);
    expect(
      (
        await asUser(
          "select sort_order from public.word_categories where word_id='00000000-0000-4000-8000-000000000021'",
        )
      ).rows,
    ).toEqual([{ sort_order: 7 }]);
  } finally {
    await db.exec("rollback");
  }
});

it("saved words are private and only visible published content can be starred", async () => {
  await asUser(
    `insert into public.saved_words(user_id,word_id) values('${a}','${word}')`,
  );
  expect((await asUser("select * from public.saved_words")).rows).toHaveLength(
    1,
  );
  expect(
    (await asUser("select * from public.saved_words", b)).rows,
  ).toHaveLength(0);
  await expect(
    asUser(
      `insert into public.saved_words(user_id,word_id) values('${a}','${draft}')`,
    ),
  ).rejects.toThrow();
  await expect(
    asUser(
      `insert into public.saved_words(user_id,word_id) values('${b}','${word}')`,
    ),
  ).rejects.toThrow();
  await expect(
    asUser("select * from public.saved_words", "", "anon"),
  ).rejects.toThrow();
  await asUser(`delete from public.saved_words where user_id='${a}'`, b);
  expect((await asUser("select * from public.saved_words")).rows).toHaveLength(
    1,
  );
  await asUser("delete from public.saved_words");
});

it("preferences update only the caller and preserve unrelated user data", async () => {
  const input = {
    daily_goal: 20,
    typing_mode: "strict",
    theme: "dark",
    session_length: 5,
    audio_speed: 0.75,
    autoplay: false,
    effects: false,
    dark_mode: true,
  };
  await asUser(
    `select public.save_preferences('${JSON.stringify(input)}'::jsonb)`,
  );
  await expect(
    asUser(
      `select public.save_preferences('${JSON.stringify({ ...input, daily_goal: "20" })}'::jsonb)`,
    ),
  ).rejects.toThrow();
  const own = await asUser("select settings from public.users");
  expect(own.rows[0]).toMatchObject({
    settings: { daily_goal: 20, theme: "dark" },
  });
  const other = await asUser("select settings from public.users", b);
  expect(other.rows[0]).not.toMatchObject({ settings: { theme: "dark" } });
  await expect(
    asUser(`select public.save_preferences('{"theme":"dark"}'::jsonb)`),
  ).rejects.toThrow();
  await expect(
    asUser(
      `select public.save_preferences('${JSON.stringify(input)}'::jsonb)`,
      "",
      "anon",
    ),
  ).rejects.toThrow();
});

it("SM-2 migration preserves existing dates and accepts nullable legacy state", async () => {
  const result = await db.query<{ sm2: unknown; due_at: string }>(
    `select sm2,due_at::text from public.user_word_state where user_id='${b}' and word_id='${word}'`,
  );
  expect(result.rows[0].sm2).toBeNull();
  expect(result.rows[0].due_at).toBeTruthy();
  await expect(
    db.exec(
      `update public.user_word_state set sm2='{"ease":0,"interval":6,"repetitions":2}' where user_id='${b}'`,
    ),
  ).rejects.toThrow();
  await db.exec(
    `update public.user_word_state set sm2='{"ease":2.5,"interval":6,"repetitions":2}' where user_id='${b}'`,
  );
  expect(
    (
      await db.query<{ sm2: { interval: number } }>(
        `select sm2 from public.user_word_state where user_id='${b}'`,
      )
    ).rows[0].sm2.interval,
  ).toBe(6);
  await db.exec(
    `update public.user_word_state set sm2=null where user_id='${b}'`,
  );
});

it("word RPC atomically persists SM-2 and duplicate events cannot change it", async () => {
  const state = (
    await db.query<{ revision: number }>(
      `select revision from public.user_word_state where user_id='${b}' and word_id='${word}'`,
    )
  ).rows[0];
  const id = "a0000000-0000-4000-8000-000000000012";
  const payload = JSON.stringify({
    box: 2,
    due_at: "2026-11-21T19:00:00Z",
    correct_streak: 1,
    lapses: 0,
    first_seen_at: "2026-11-19T12:00:00Z",
    mastered: false,
    sm2: { ease: 2.5, interval: 1, repetitions: 1 },
    evidence: { scheduler_version: "sm2-v1", assisted: false, quality: 4 },
  });
  const sql = `select public.commit_word_review('${b}','${word}','${id}','typing',true,1000,'2026-11-20T12:00:00Z',${state.revision},'${payload}'::jsonb,'account') as result`;
  expect((await asUser(sql, b, "service_role")).rows[0]).toEqual({
    result: "saved",
  });
  expect((await asUser(sql, b, "service_role")).rows[0]).toEqual({
    result: "duplicate",
  });
  const saved = (
    await db.query<{ revision: number; sm2: { interval: number } }>(
      `select revision,sm2 from public.user_word_state where user_id='${b}' and word_id='${word}'`,
    )
  ).rows[0];
  expect(saved.revision).toBe(state.revision + 1);
  expect(saved.sm2.interval).toBe(1);
});

it("review evidence is durable while historical rows are not backfilled with invented quality", async () => {
  const rows = (
    await db.query<{
      scheduler_version: string;
      assisted: boolean;
      quality: number;
    }>(
      `select scheduler_version,assisted,quality from public.review_log where client_event_id='a0000000-0000-4000-8000-000000000012'`,
    )
  ).rows;
  expect(rows[0]).toEqual({
    scheduler_version: "sm2-v1",
    assisted: false,
    quality: 4,
  });
});

it('mobile profile RLS isolates accounts and minute goals reject unsupported values',async()=>{
 await asUser(`insert into public.mobile_profiles(user_id,purpose,level,minutes_goal,completed_at) values('${a}','work','zero',15,now())`);
 expect((await asUser(`select * from public.mobile_profiles`,b)).rows).toHaveLength(0);
 await expect(asUser(`insert into public.mobile_profiles(user_id,purpose,level,minutes_goal,completed_at) values('${b}','work','A1',15,now())`,a)).rejects.toThrow();
 await expect(asUser(`update public.mobile_profiles set minutes_goal=999 where user_id='${a}'`,a)).rejects.toThrow();
 await asUser(`select public.set_mobile_word_goal(5)`,a);
 expect((await db.query<{settings:{daily_goal:number}}>(`select settings from public.users where id='${a}'`)).rows[0].settings.daily_goal).toBe(5);
});
it('badge awarding is privileged, based on real records and idempotent',async()=>{
 await expect(asUser(`select public.award_mobile_badges('${b}')`,a)).rejects.toThrow();
 await asUser(`select public.award_mobile_badges('${b}')`,b,'service_role');await asUser(`select public.award_mobile_badges('${b}')`,b,'service_role');
 const rows=await db.query<{slug:string}>(`select b.slug from public.user_badges u join public.badges b on b.id=u.badge_id where u.user_id='${b}'`);
 expect(rows.rows.map(r=>r.slug)).toContain('mobile-first-answer');expect(rows.rows.map(r=>r.slug)).not.toContain('mobile-hundred-words');
});
