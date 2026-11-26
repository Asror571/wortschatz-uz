import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect } from "vitest";
const db = new PGlite();
beforeAll(async () => {
  await db.exec(
    "create role anon;create role authenticated;create role service_role;",
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202611260028_aggregate_metrics.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
}, 20000);
afterAll(() => db.close());
it("metrics aggregate counts without storing account identifiers or answers", async () => {
  await db.query("select record_metric('study_start','web','ru')");
  await db.query("select record_metric('study_start','web','ru')");
  const rows = (
    await db.query<{ count: number }>("select * from analytics_daily")
  ).rows;
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].count)).toBe(2);
  expect(Object.keys(rows[0]).sort()).toEqual([
    "count",
    "day",
    "event",
    "locale",
    "platform",
  ]);
  await expect(
    db.query("select record_metric('email:private@example.com','web','ru')"),
  ).rejects.toThrow();
});
it("anonymous clients cannot read aggregate data or forge a DB count", async () => {
  await db.exec("set role anon");
  try {
    await expect(db.query("select * from analytics_daily")).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      db.query("select record_metric('page_view','web','uz')"),
    ).rejects.toThrow(/permission denied/);
  } finally {
    await db.exec("reset role");
  }
});
