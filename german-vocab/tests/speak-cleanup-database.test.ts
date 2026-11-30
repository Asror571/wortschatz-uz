import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
const db = new PGlite();
const a = "d2000000-0000-4000-8000-000000000001";
const b = "d2000000-0000-4000-8000-000000000002";
const secret = "fixture-cleanup-secret-never-a-real-credential";
beforeAll(async () => {
  await db.exec(
    [
      "create schema auth; create table auth.users(id uuid primary key);",
      "create role anon; create role authenticated; create role service_role;",
      "create schema vault; create table vault.decrypted_secrets(name text, decrypted_secret text);",
      "create schema net; create table net.requests(id bigserial primary key,url text,headers jsonb,timeout_ms integer);",
      "create function net.http_get(url text, params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000) returns bigint language sql as $$ insert into net.requests(url,headers,timeout_ms) values(url,headers,timeout_milliseconds) returning id; $$;",
    ].join("\n"),
  );
  for (const name of [
    "202611250027_speak_and_waitlist.sql",
    "202611270029_speak_cleanup_tick.sql",
  ]) {
    await db.exec(
      await readFile(
        new URL("../supabase/migrations/" + name, import.meta.url),
        "utf8",
      ),
    );
  }
  await db.query("insert into auth.users values($1),($2)", [a, b]);
}, 30000);
beforeEach(async () => {
  await db.exec(
    "truncate speak_sessions cascade; truncate vault.decrypted_secrets,net.requests;",
  );
});
afterAll(() => db.close());
async function tick() {
  return (
    await db.query<{ id: number | null }>("select speak_cleanup_tick() id")
  ).rows[0].id;
}
async function configure() {
  await db.query(
    "insert into vault.decrypted_secrets values('wortschatz_speak_cleanup',$1)",
    [secret],
  );
}
it("never enqueues an HTTP request without a configured secret or pending room", async () => {
  expect(await tick()).toBeNull();
  await configure();
  expect(await tick()).toBeNull();
  expect((await db.query("select * from net.requests")).rows).toHaveLength(0);
});
it("expires a stale lease and enqueues only the fixed cleanup destination", async () => {
  await configure();
  await db.query(
    "insert into speak_sessions(user_a,user_b,level,heartbeat_a) values($1,$2,'A1',now()-interval '46 seconds')",
    [a, b],
  );
  expect(await tick()).not.toBeNull();
  const rows = (
    await db.query<{
      url: string;
      headers: Record<string, string>;
      timeout_ms: number;
    }>("select * from net.requests")
  ).rows;
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    url: "https://wortschatz-uz-asror571s-projects.vercel.app/api/speak/cleanup",
    headers: { Authorization: "Bearer " + secret },
    timeout_ms: 10000,
  });
  expect(
    (await db.query("select id from speak_sessions where ended_at is not null"))
      .rows,
  ).toHaveLength(1);
});
it("stops enqueueing once the media room is acknowledged closed", async () => {
  await configure();
  await db.query(
    "insert into speak_sessions(user_a,user_b,level,ended_at,closed_at) values($1,$2,'A1',now(),now())",
    [a, b],
  );
  expect(await tick()).toBeNull();
});
it("denies direct anonymous and authenticated access to the Vault-backed scheduler", async () => {
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    try {
      await expect(tick()).rejects.toMatchObject({ code: "42501" });
    } finally {
      await db.exec("reset role");
    }
  }
});
