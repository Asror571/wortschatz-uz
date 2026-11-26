import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, beforeEach, afterAll, it, expect } from "vitest";
const db = new PGlite();
const ids = [1, 2, 3, 4].map(
  (n) => `d1000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
);
beforeAll(async () => {
  await db.exec(
    "create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;create role service_role;",
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202611250027_speak_and_waitlist.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  for (const id of ids)
    await db.query("insert into auth.users values($1)", [id]);
}, 20000);
beforeEach(async () => {
  await db.exec(
    "truncate speak_feedback,speak_reports,speak_blocks,speak_queue,speak_sessions,speak_consents,ai_waitlist cascade",
  );
});
afterAll(() => db.close());
async function action(
  user: string,
  name: string,
  level: string | null = null,
  session: string | null = null,
) {
  return (
    await db.query<{
      data: {
        state: string;
        session_id?: string;
        identity?: string;
        peer?: string;
        waitlisted: boolean;
      };
    }>("select speak_action($1,$2,$3,$4,'abuse',4) data", [
      user,
      name,
      level,
      session,
    ])
  ).rows[0].data;
}
it("atomically matches only same-level users, never one account twice", async () => {
  expect((await action(ids[0], "join", "A1")).state).toBe("waiting");
  expect((await action(ids[1], "join", "B1")).state).toBe("waiting");
  const matched = await action(ids[2], "join", "A1");
  expect(matched.state).toBe("matched");
  expect(matched.identity).not.toBe(ids[2]);
  expect(matched.peer).not.toBe(ids[0]);
  expect((await action(ids[2], "join", "A1")).session_id).toBe(
    matched.session_id,
  );
  expect((await action(ids[0], "state")).session_id).toBe(matched.session_id);
  expect((await db.query("select * from speak_sessions")).rows).toHaveLength(1);
});
it("cancelling a join/match race terminates the new session", async () => {
  await action(ids[0], "join", "A1");
  await action(ids[1], "join", "A1");
  await action(ids[0], "leave");
  expect((await action(ids[1], "token")).state).toBe("ended");
});
it("expires stale queue entries and five-minute calls before a token is returned", async () => {
  await action(ids[0], "join", "A1");
  await db.exec(
    "update speak_queue set heartbeat_at=now()-interval '46 seconds'",
  );
  expect((await action(ids[1], "join", "A1")).state).toBe("waiting");
  await action(ids[0], "join", "A1");
  await db.exec("update speak_sessions set ends_at=now()-interval '1 second'");
  expect((await action(ids[1], "token")).state).toBe("ended");
  expect((await db.query("select * from speak_expired()")).rows).toHaveLength(
    1,
  );
});
it("reports require session membership and block both future matching directions", async () => {
  await action(ids[0], "join", "A1");
  const s = await action(ids[1], "join", "A1");
  await expect(action(ids[2], "report", null, s.session_id)).rejects.toThrow(
    /membership/,
  );
  await action(ids[0], "report", null, s.session_id);
  await action(ids[0], "report", null, s.session_id);
  expect((await db.query("select * from speak_reports")).rows).toHaveLength(1);
  await action(ids[1], "join", "A1");
  expect((await action(ids[0], "join", "A1")).state).toBe("waiting");
});
it("waitlist consent can be withdrawn without storing an email", async () => {
  expect((await action(ids[0], "waitlist")).waitlisted).toBe(true);
  expect((await action(ids[0], "unwaitlist")).waitlisted).toBe(false);
});
it("learners and anonymous clients cannot read peers, reports, or call trusted RPCs", async () => {
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`set role ${role}`);
    try {
      for (const name of [
        "speak_queue",
        "speak_sessions",
        "speak_blocks",
        "speak_reports",
        "ai_waitlist",
      ]) {
        await expect(db.query(`select * from ${name}`)).rejects.toThrow(
          /permission denied/,
        );
      }
      await expect(action(ids[0], "join", "A1")).rejects.toThrow(
        /permission denied/,
      );
    } finally {
      await db.exec("reset role");
    }
  }
});

it("admits simultaneous joins into disjoint two-person sessions",async()=>{
 await Promise.all(ids.map(id=>action(id,"join","A1")));
 const rows=(await db.query<{user_a:string;user_b:string}>("select user_a,user_b from speak_sessions where ended_at is null")).rows;
 expect(rows).toHaveLength(2);expect(new Set(rows.flatMap(row=>[row.user_a,row.user_b])).size).toBe(4);
 expect((await db.query("select * from speak_queue")).rows).toHaveLength(0);
});
