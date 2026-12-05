import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { getFeatureFlags } from "@/lib/feature-flags";
import { sanitizeAnalyticsProps } from "@/lib/analytics/lummeo-analytics";

describe("Phase 8 Hardening: Feature Flags, Zero-PII Analytics & EXPLAIN Indexes", () => {
  it("keeps BILLING_ENABLED=false by default and exposes risky module flags", () => {
    const flags = getFeatureFlags();
    expect(flags.billingEnabled).toBe(false);
    expect(typeof flags.aiEssayEnabled).toBe("boolean");
    expect(typeof flags.aiImageOcrEnabled).toBe("boolean");
    expect(typeof flags.speakingAiEnabled).toBe("boolean");
    expect(typeof flags.leaderboardEnabled).toBe("boolean");
  });

  it("strips all PII keys from analytics payloads", () => {
    const clean = sanitizeAnalyticsProps({
      lesson_id: "a1-u1-l1",
      score: 92,
      email: "secret@example.com",
      phone: "+998901234567",
      text: "private essay",
      token: "jwt-123",
    });
    expect(clean).toEqual({ lesson_id: "a1-u1-l1", score: 92 });
  });

  it("verifies critical Postgres indexes exist and appear in EXPLAIN plan", async () => {
    const db = new PGlite();
    try {
      const readSql = (rel: string) =>
        readFile(new URL(`../supabase/${rel}`, import.meta.url), "utf8");
      await db.exec(`
        create role anon nologin;
        create role authenticated nologin;
        create role service_role nologin bypassrls;
        create schema auth;
        create table auth.users (id uuid primary key, email text, raw_app_meta_data jsonb default '{}', raw_user_meta_data jsonb default '{}');
        create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
        grant usage on schema auth to anon, authenticated;
      `);
      await db.exec(await readSql("migrations/202611160001_initial.sql"));
      await db.exec(await readSql("migrations/202612050001_phase1_foundation_schema.sql"));

      // Force planner to evaluate index scan even on small table
      await db.exec("set enable_seqscan = off;");
      const explainSrs = await db.query<{ "QUERY PLAN": string }>(
        `explain select * from public.user_word_state
         where user_id = '00000000-0000-4000-8000-000000000001'
           and due_at <= now()`,
      );
      const srsPlanText = explainSrs.rows.map((r) => r["QUERY PLAN"]).join("\n");
      expect(srsPlanText).toContain("idx_user_word_state_user_due");

      const explainWords = await db.query<{ "QUERY PLAN": string }>(
        `explain select * from public.words where lower(lemma) = 'hallo'`,
      );
      const wordsPlanText = explainWords.rows.map((r) => r["QUERY PLAN"]).join("\n");
      expect(wordsPlanText).toContain("idx_words_lemma_lower");
    } finally {
      await db.close();
    }
  });
});
