import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { beforeAll, afterAll, it, expect } from "vitest";
import { contentIssues } from "../lib/content/quality";
const db = new PGlite();
const editor = "e0000000-0000-4000-8000-000000000001",
  reviewer = "e0000000-0000-4000-8000-000000000002",
  admin = "e0000000-0000-4000-8000-000000000003",
  learner = "e0000000-0000-4000-8000-000000000004",
  word = "e0000000-0000-4000-8000-000000000010";
async function asUser(sql: string, id = editor) {
  try {
    await db.exec(
      `set role authenticated;select set_config('request.jwt.claim.sub','${id}',false)`,
    );
    return await db.query<Record<string, unknown>>(sql);
  } finally {
    await db.exec("reset role");
  }
}
async function row() {
  return (
    await db.query<{
      review_version: number;
      status: string;
      translation_uz: string;
      raw_uz: string;
      reviewed_by: string;
    }>(`select * from public.words where id='${word}'`)
  ).rows[0];
}
async function action(
  type: string,
  id = editor,
  data: Record<string, unknown> = {},
  revision?: number,
) {
  const version = revision ?? (await row()).review_version;
  return asUser(
    `select public.review_content_word('${word}',${version},'${type}','${JSON.stringify(data).replaceAll("'", "''")}'::jsonb,'fixture audit reason') as status`,
    id,
  );
}
beforeAll(async () => {
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create schema storage;create table auth.identities(provider text,provider_id text,identity_data jsonb,user_id uuid);
 create table auth.users(id uuid primary key,email text,raw_app_meta_data jsonb default '{}',raw_user_meta_data jsonb default '{}');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;grant usage on schema storage to anon,authenticated;grant select,insert,update,delete on storage.objects to anon,authenticated;`);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  // PGlite cannot load hosted pg_cron/pg_net extensions. Verify scheduler
  // provisioning against real Supabase Postgres; keep its application function
  // (029) in this suite and test its permissions separately.
  for (const file of (await readdir(dir))
    .filter(
      (f) =>
        f.endsWith(".sql") && f !== "202611270030_speak_cleanup_scheduler.sql",
    )
    .sort())
    await db.exec(await readFile(new URL(file, dir), "utf8"));
  for (const [id, role] of [
    [editor, "editor"],
    [reviewer, "reviewer"],
    [admin, "admin"],
    [learner, "learner"],
  ])
    await db.exec(
      `insert into auth.users(id)values('${id}');update public.users set role='${role}' where id='${id}'`,
    );
  await db.exec(
    `insert into public.words(id,lemma,pos,translation_uz,raw_de,raw_uz,lektion,source,publication_basis) values('${word}','fixture DE','other','fixture UZ','immutable DE','immutable UZ',1,'TEST ONLY — never imported','owner_requested_internal_pilot')`,
  );
}, 20000);
afterAll(() => db.close());
it("learners cannot call the review RPC, editors cannot approve, and staff cannot rewrite source evidence", async () => {
  await expect(
    action("edit", learner, { translation_uz: "forged" }),
  ).rejects.toThrow();
  await expect(action("approve", editor)).rejects.toThrow();
  await expect(action("edit", editor, { source: "forged" })).rejects.toThrow();
  await expect(
    asUser(`update public.words set raw_uz='forged' where id='${word}'`),
  ).rejects.toThrow();
  expect((await row()).raw_uz).toBe("immutable UZ");
});
it("proposals stay separate, applying needs explicit reviewer action, and stale edits cannot overwrite", async () => {
  const old = (await row()).review_version;
  await action("proposal", editor, {
    translation_uz_proposal: "fixture proposal",
    example_de_proposal: null,
    example_uz_proposal: null,
    pron_tip_uz_proposal: null,
  });
  expect((await row()).translation_uz).toBe("fixture UZ");
  await expect(action("approve", reviewer)).rejects.toThrow();
  await expect(action("apply", editor)).rejects.toThrow();
  expect(
    (await action("edit", editor, { translation_uz: "stale" }, old)).rows[0],
  ).toEqual({ status: "conflict" });
  await action("apply", reviewer);
  expect(await row()).toMatchObject({
    translation_uz: "fixture proposal",
    status: "needs_review",
    raw_uz: "immutable UZ",
  });
  await action("approve", reviewer);
  expect(await row()).toMatchObject({
    status: "approved",
    reviewed_by: reviewer,
  });
  await expect(action("publish", reviewer)).rejects.toThrow();
  await action("publish", admin);
  expect((await row()).status).toBe("published");
});
it("QC defects block approval and licensing is admin-only even through direct SQL", async () => {
  await action("edit", editor, { qc_flags: ["fixture flag"] });
  await expect(action("approve", reviewer)).rejects.toThrow();
  await expect(
    action("edit", editor, { license_status: "own" }),
  ).rejects.toThrow();
  await expect(
    asUser(
      `update public.words set license_status='own' where id='${word}'`,
      reviewer,
    ),
  ).rejects.toThrow();
  await action("edit", editor, { qc_flags: [] });
});
it("public release requires paired examples, reviewed visual, license and existing Storage audio, atomically", async () => {
  await action("edit", admin, {
    license_status: "cleared",
    source_license: "fixture license evidence",
  });
  await action("approve", reviewer);
  const approved = await row();
  await expect(action("publish", admin)).rejects.toThrow();
  expect(await row()).toMatchObject({
    status: "approved",
    review_version: approved.review_version,
  });
  await action("edit", editor, {
    example_de: "fixture example DE",
    example_uz: "fixture example UZ",
    visual_note_uz: "fixture concept",
    audio_word_url: "fixture.mp3",
  });
  await action("approve", reviewer);
  await expect(action("publish", admin)).rejects.toThrow();
  await db.exec(
    `insert into storage.objects(bucket_id,name)values('vocabulary-audio','fixture.mp3')`,
  );
  await action("publish", admin);
  expect((await row()).status).toBe("published");
  const entries = await asUser(
    `select actor_id,reason from public.audit_log where row_id='${word}' order by id desc limit 1`,
    reviewer,
  );
  expect(entries.rows[0]).toEqual({
    actor_id: admin,
    reason: "fixture audit reason",
  });
});
it("SQL and pure quality checks agree on the same unmodified source record", async () => {
  const w = (await db.query(`select * from public.words where id='${word}'`))
    .rows[0];
  const sql = await asUser(
    `select public.content_blockers(w,true) as issues from public.words w where id='${word}'`,
    reviewer,
  );
  expect(sql.rows[0]).toEqual({
    issues: contentIssues(w as Parameters<typeof contentIssues>[0], true),
  });
});
it("report resolution is staff-only, audited and does not rewrite the vocabulary", async () => {
  const report = "e0000000-0000-4000-8000-000000000020",
    before = await row();
  await asUser(
    `insert into public.reports(id,user_id,word_id,reason,comment)values('${report}','${learner}','${word}','translation','fixture report')`,
    learner,
  );
  await expect(
    action("report", learner, { report_id: report, status: "fixed" }),
  ).rejects.toThrow();
  await action("report", editor, { report_id: report, status: "fixed" });
  expect(
    (await db.query(`select status from public.reports where id='${report}'`))
      .rows[0],
  ).toEqual({ status: "fixed" });
  expect((await row()).review_version).toBe(before.review_version);
  expect(
    (
      await asUser(
        `select actor_id,reason from public.audit_log where row_id='${report}'`,
        reviewer,
      )
    ).rows[0],
  ).toEqual({ actor_id: editor, reason: "fixture audit reason" });
});
it("empty and unresolved topic proposals cannot be silently applied or approved", async () => {
  await expect(action("proposal", editor, {})).rejects.toThrow();
  await action("proposal", editor, {
    translation_uz_proposal: "fixture alternate",
  });
  await asUser(
    `update public.word_proposals set topic_slugs_proposal=array['fixture-topic'] where word_id='${word}'`,
    editor,
  );
  await expect(action("apply", reviewer)).rejects.toThrow();
  await expect(action("approve", reviewer)).rejects.toThrow();
  await action("reject", reviewer);
  expect((await row()).status).toBe("needs_review");
  expect(
    (
      await db.query(
        `select * from public.word_proposals where word_id='${word}'`,
      )
    ).rows,
  ).toHaveLength(0);
});
it("public publication cannot bypass approval using direct authenticated table updates", async () => {
  await expect(
    asUser(
      `update public.words set status='published' where id='${word}'`,
      admin,
    ),
  ).rejects.toThrow();
  expect((await row()).status).toBe("needs_review");
});

const noun = "e0000000-0000-4000-8000-000000000040",
  exception = "e0000000-0000-4000-8000-000000000041";
async function resource(
  kind: string,
  type: string,
  id: string | null,
  data: Record<string, unknown> = {},
  user = admin,
  revision?: number,
) {
  const table = kind === "category" ? "categories" : "article_rules";
  const version =
    revision ??
    (id
      ? (
          await db.query<{ manage_version: number }>(
            `select manage_version from public.${table} where id='${id}'`,
          )
        ).rows[0].manage_version
      : 0);
  return asUser(
    `select public.manage_content_resource('${kind}',${id ? `'${id}'` : "null"},${version},'${type}','${JSON.stringify(data).replaceAll("'", "''")}'::jsonb,'fixture resource reason') as result`,
    user,
  );
}
it("category CRUD is admin-only, versioned, source-backed and cannot cascade-delete used groups", async () => {
  await db.exec(
    `insert into public.words(id,lemma,article,pos,plural,translation_uz,lektion,source,status,reviewed_at,publication_basis) values('${noun}','FIXTURE','der','noun','fixture plural','fixture',12,'TEST ONLY','published',now(),'owner_requested_internal_pilot'),('${exception}','EXCEPTIONFIXTURE','die','noun','fixture plural','fixture',12,'TEST ONLY','published',now(),'owner_requested_internal_pilot')`,
  );
  const data = {
    slug: "fixture-resource",
    title_uz: "fixture category",
    type: "topic",
    sort_order: 1,
    icon: null,
    word_ids: [noun],
  };
  await expect(
    resource("category", "save", null, data, editor),
  ).rejects.toThrow();
  const result = (await resource("category", "save", null, data)).rows[0]
    .result as { id: string };
  const id = result.id;
  expect(
    (
      await resource(
        "category",
        "save",
        id,
        { ...data, title_uz: "stale" },
        admin,
        99,
      )
    ).rows[0].result,
  ).toEqual({ status: "conflict" });
  expect((await resource("category", "delete", id)).rows[0].result).toEqual({
    status: "in_use",
  });
  await expect(
    asUser(`delete from public.categories where id='${id}'`, admin),
  ).rejects.toThrow();
  await resource("category", "save", id, {
    ...data,
    title_uz: "fixture edited",
    word_ids: [],
  });
  expect((await resource("category", "delete", id)).rows[0].result).toEqual({
    status: "saved",
  });
});
it("article rule examples are actual source nouns, approval is separate, and internal words cannot become public rules", async () => {
  const data = {
    kind: "suffix",
    pattern: "-FIXTURE",
    article: "der",
    explanation_uz: "Fixture explanation",
    word_ids: [noun, exception],
    example_ids: [noun],
    exception_ids: [exception],
    internal_pilot_only: true,
  };
  await expect(
    resource(
      "rule",
      "save",
      null,
      { ...data, example_ids: [exception] },
      editor,
    ),
  ).rejects.toThrow();
  const created = (await resource("rule", "save", null, data, editor)).rows[0]
    .result as { id: string };
  const id = created.id;
  await expect(resource("rule", "approve", id, {}, editor)).rejects.toThrow();
  await resource("rule", "approve", id, {}, reviewer);
  await resource("rule", "publish", id, {}, admin);
  expect(
    (
      await asUser(
        `select * from public.article_rules where id='${id}'`,
        learner,
      )
    ).rows,
  ).toHaveLength(0);
  await expect(
    asUser(`delete from public.article_rules where id='${id}'`, admin),
  ).rejects.toThrow();
  await resource(
    "rule",
    "save",
    id,
    { ...data, internal_pilot_only: false },
    editor,
  );
  await resource("rule", "approve", id, {}, reviewer);
  await expect(resource("rule", "publish", id, {}, admin)).rejects.toThrow();
  await resource("rule", "save", id, { ...data, pattern: "-MISMATCH" }, editor);
  await expect(resource("rule", "approve", id, {}, reviewer)).rejects.toThrow();
  await resource(
    "rule",
    "save",
    id,
    { ...data, word_ids: [], example_ids: [], exception_ids: [] },
    admin,
  );
  expect((await resource("rule", "delete", id)).rows[0].result).toMatchObject({
    status: "saved",
  });
});
it("CSV intake is private, immutable needs_review/internal_only and idempotent without touching vocabulary", async () => {
  const { createHash } = await import("node:crypto"),
    csv = "fixture header\nfixture row",
    hash = createHash("sha256").update(csv).digest("hex");
  const before = (await db.query(`select count(*) as count from public.words`))
    .rows[0];
  const sql = `select public.stage_content_csv('fixture.csv','${csv}','${hash}',1,'fixture intake reason') as result`;
  await expect(asUser(sql, learner)).rejects.toThrow();
  await expect(asUser(sql, reviewer)).rejects.toThrow();
  const first = (await asUser(sql, editor)).rows[0].result as { id: string };
  expect((await asUser(sql, admin)).rows[0].result).toEqual({
    status: "duplicate",
    id: first.id,
  });
  expect(
    (await asUser("select * from public.content_import_batches", learner)).rows,
  ).toHaveLength(0);
  expect(
    (
      await asUser(
        "select status,license_status from public.content_import_batches",
        reviewer,
      )
    ).rows[0],
  ).toEqual({ status: "needs_review", license_status: "internal_only" });
  await expect(
    asUser(
      `update public.content_import_batches set status='published' where id='${first.id}'`,
      editor,
    ),
  ).rejects.toThrow();
  expect(
    (await db.query(`select count(*) as count from public.words`)).rows[0],
  ).toEqual(before);
  await expect(
    asUser(sql.replace(hash, "b".repeat(64)), editor),
  ).rejects.toThrow();
});
it("bulk review is all-or-nothing, lesson-scoped, versioned and never publishes", async () => {
  const first = "e0000000-0000-4000-8000-000000000050",
    second = "e0000000-0000-4000-8000-000000000051";
  await db.exec(
    `insert into public.words(id,lemma,pos,translation_uz,lektion,source,status,qc_flags) values('${first}','FIXTURE FIRST','other','fixture',12,'TEST ONLY','needs_review','{}'),('${second}','FIXTURE SECOND','other','fixture',12,'TEST ONLY','needs_review',array['fixture flag'])`,
  );
  const items = JSON.stringify([
    { id: first, revision: 0 },
    { id: second, revision: 0 },
  ]);
  const sql = `select public.bulk_approve_content('${items}'::jsonb,12,'fixture bulk reason') as result`;
  await expect(asUser(sql, editor)).rejects.toThrow();
  await expect(asUser(sql, reviewer)).rejects.toThrow();
  expect(
    (await db.query(`select status from public.words where id='${first}'`))
      .rows[0],
  ).toEqual({ status: "needs_review" });
  await db.exec(`update public.words set qc_flags='{}' where id='${second}'`);
  expect((await asUser(sql, reviewer)).rows[0]).toEqual({ result: "conflict" });
  const revision = (
    await db.query<{ review_version: number }>(
      `select review_version from public.words where id='${second}'`,
    )
  ).rows[0].review_version;
  const valid = JSON.stringify([
    { id: first, revision: 0 },
    { id: second, revision },
  ]);
  expect((await asUser(sql.replace(items, valid), reviewer)).rows[0]).toEqual({
    result: "saved",
  });
  expect(
    (
      await db.query(
        `select distinct status from public.words where id in ('${first}','${second}')`,
      )
    ).rows,
  ).toEqual([{ status: "approved" }]);
});
it("account statistics are admin-only and separate internal pilots from actual answer activity", async () => {
  await db.exec(
    `update public.users set auth_provider='email' where id='${learner}';update public.users set auth_provider='local_pilot' where id='${editor}';insert into public.daily_stats(user_id,reviews,correct)values('${learner}',1,1),('${editor}',20,20)`,
  );
  await expect(
    asUser("select public.admin_content_stats()", reviewer),
  ).rejects.toThrow();
  const stats = (
    await asUser("select public.admin_content_stats() as stats", admin)
  ).rows[0].stats as { registered: number; pilot: number; active_7d: number };
  expect(stats).toMatchObject({ registered: 1, pilot: 1, active_7d: 1 });
});
it("withdrawing a linked source word immediately returns its published rule to review", async () => {
  const data = {
    kind: "suffix",
    pattern: "-FIXTURE",
    article: "der",
    explanation_uz: "Fixture explanation",
    word_ids: [noun],
    example_ids: [noun],
    exception_ids: [],
    internal_pilot_only: true,
  };
  const created = (await resource("rule", "save", null, data, editor)).rows[0]
    .result as { id: string };
  await resource("rule", "approve", created.id, {}, reviewer);
  await resource("rule", "publish", created.id, {}, admin);
  // Direct admin edit relies on the BEFORE word guard to change status; the AFTER guard must see it.
  await asUser(
    `update public.words set note_uz='fixture recheck' where id='${noun}'`,
    admin,
  );
  expect(
    (
      await db.query(
        `select status from public.article_rules where id='${created.id}'`,
      )
    ).rows[0],
  ).toEqual({ status: "needs_review" });
  await resource(
    "rule",
    "save",
    created.id,
    { ...data, word_ids: [], example_ids: [] },
    admin,
  );
  await resource("rule", "delete", created.id, {}, admin);
});
it("the existing service-only owner bootstrap remains internal and does not bypass authenticated review", async () => {
  const id = "e0000000-0000-4000-8000-000000000099";
  await db.exec(
    `insert into public.article_rules(id,kind,pattern,article,explanation_uz,examples,status,reviewed_at,internal_pilot_only,publication_basis)values('${id}','suffix','fixture','der','Fixture legacy content','["UNMAPPED FIXTURE"]','published',now(),true,'owner_requested_internal_pilot')`,
  );
  expect(
    (
      await asUser(
        `select id from public.article_rules where id='${id}'`,
        learner,
      )
    ).rows,
  ).toHaveLength(0);
  await resource("rule", "return", id, {}, admin);
  await expect(resource("rule", "approve", id, {}, reviewer)).rejects.toThrow();
  await resource("rule", "delete", id, {}, admin);
});
it("an intake batch does not block deletion of its author account or gain public visibility", async () => {
  const id = "e0000000-0000-4000-8000-000000000007",
    csv = "fixture account deletion",
    { createHash } = await import("node:crypto"),
    hash = createHash("sha256").update(csv).digest("hex");
  await db.exec(
    `insert into auth.users(id)values('${id}');update public.users set role='editor' where id='${id}'`,
  );
  const result = (
    await asUser(
      `select public.stage_content_csv('fixture-delete.csv','${csv}','${hash}',1,'fixture deletion check') as result`,
      id,
    )
  ).rows[0].result as { id: string };
  await db.exec(`delete from auth.users where id='${id}'`);
  expect(
    (
      await db.query(
        `select created_by,status,license_status from public.content_import_batches where id='${result.id}'`,
      )
    ).rows[0],
  ).toEqual({
    created_by: null,
    status: "needs_review",
    license_status: "internal_only",
  });
  expect(
    (
      await asUser(
        `select id from public.content_import_batches where id='${result.id}'`,
        learner,
      )
    ).rows,
  ).toHaveLength(0);
});
