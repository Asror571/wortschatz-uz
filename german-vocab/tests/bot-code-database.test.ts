import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
const db = new PGlite();
const id = "a".repeat(43);
beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key);
    create table auth.identities(provider text, provider_id text, identity_data jsonb, user_id uuid);
    insert into auth.identities values('custom:telegram','original-opaque-oidc-sub','{"id":"123","name":"Existing learner"}',null);`);
  await db.exec(await readFile(new URL("../supabase/migrations/202611240026_telegram_bot_login.sql", import.meta.url), "utf8"));
});
afterAll(() => db.close());
beforeEach(async () => { await db.exec("delete from public.telegram_login_transactions"); await db.query("insert into public.telegram_login_transactions(id,browser_hash,state,nonce,challenge) values($1,'browser','opaque-state','original-nonce','challenge')", [id]); });
async function issue(user = "123", update = 1, hash = "correct") { return (await db.query<{ ok: boolean }>("select public.issue_telegram_login_code($1,$2,'Learner',$3,$4) as ok", [id, user, update, hash])).rows[0].ok; }
async function approve(browser = "browser", code = "correct", authorization = "auth-code") { return (await db.query<{ state: string | null }>("select public.approve_telegram_login($1,$2,$3,$4) as state", [id, browser, code, authorization])).rows[0].state; }
async function redeem(challenge = "challenge") { return (await db.query<{ claims: { sub: string; nonce: string } | null }>("select public.redeem_telegram_login('auth-code',$1) as claims", [challenge])).rows[0].claims; }
it("preserves an existing Telegram OIDC subject and returns its nonce", async () => { expect(await issue()).toBe(true); expect(await approve()).toBe("opaque-state"); expect(await redeem()).toMatchObject({ sub: "original-opaque-oidc-sub", nonce: "original-nonce" }); });
it("cannot approve without a delivered code", async () => { expect(await approve()).toBeNull(); });
it("requires the initiating browser secret", async () => { await issue(); expect(await approve("other-browser")).toBeNull(); expect(await approve()).toBe("opaque-state"); });
it("locks after five wrong attempts even after a resend", async () => { await issue(); for (let n = 0; n < 5; n++) expect(await approve("browser", "wrong")).toBeNull(); expect(await approve()).toBeNull(); expect(await issue("123", 2)).toBe(false); });
it("refuses to rebind a transaction to another Telegram user", async () => { await issue(); expect(await issue("456", 2)).toBe(false); });
it("is idempotent for Telegram retries and rate-limits a new delivery", async () => { expect(await issue()).toBe(true); expect(await issue()).toBe(true); expect(await issue("123", 2)).toBe(false); });
it("invalidates a code after two minutes", async () => { await issue(); await db.exec("update public.telegram_login_transactions set code_expires_at=now()-interval '1 second'"); expect(await approve()).toBeNull(); });
it("cannot approve or deliver into an expired login transaction", async () => { await issue(); await db.exec("update public.telegram_login_transactions set expires_at=now()-interval '1 second'"); expect(await approve()).toBeNull(); expect(await issue()).toBe(false); });
it("approves a code only once", async () => { await issue(); expect(await approve()).toBeTruthy(); expect(await approve()).toBeNull(); expect(await issue()).toBe(false); });
it("requires PKCE and consumes an authorization code once", async () => { await issue(); await approve(); expect(await redeem("wrong-challenge")).toBeNull(); expect(await redeem()).not.toBeNull(); expect(await redeem()).toBeNull(); });
it("rejects expired authorization codes", async () => { await issue(); await approve(); await db.exec("update public.telegram_login_transactions set authorization_expires_at=now()-interval '1 second'"); expect(await redeem()).toBeNull(); });
it("denies learner and anonymous access to code tables and RPCs", async () => {
  for (const role of ["anon", "authenticated"]) { await db.exec(`set role ${role}`); try { await expect(db.query("select * from public.telegram_login_transactions")).rejects.toThrow(/permission denied/); await expect(db.query("select public.approve_telegram_login('a','b','c','d')")).rejects.toThrow(/permission denied/); } finally { await db.exec("reset role"); } }
});
it("enrolls an opaque legacy identity only with its existing verified account binding and the bot code", async () => {
  const owner = "a1000000-0000-4000-8000-000000000001";
  await db.query("insert into auth.users values($1)", [owner]);
  await db.query("insert into auth.identities values('custom:telegram','opaque-legacy-without-numeric-id','{}',$1)", [owner]);
  expect((await db.query<{ ready: boolean }>("select public.telegram_bridge_ready() as ready")).rows[0].ready).toBe(false);
  await db.query("update public.telegram_login_transactions set enroll_user_id=$1,enroll_subject='opaque-legacy-without-numeric-id' where id=$2", [owner,id]);
  await issue("789");
  expect(await approve("browser", "incorrect")).toBeNull();
  expect(await approve()).toBe("enrolled");
  const principal = await db.query<{ subject: string }>("select subject from public.telegram_login_principals where telegram_id='789'");
  expect(principal.rows[0].subject).toBe("opaque-legacy-without-numeric-id");
  expect((await db.query<{ ready: boolean }>("select public.telegram_bridge_ready() as ready")).rows[0].ready).toBe(true);
  expect(await redeem()).toBeNull();
});
