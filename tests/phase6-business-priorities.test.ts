import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  createPlacementSession,
  DEFAULT_CEFR_MAPPING,
  finalizePlacement,
  generateCertificateCode,
  mapScoreToEstimatedCefr,
  recordPlacementAnswer,
  validateTestDuration,
  type PlacementCefrLevel,
} from "@/packages/cefr";
import {
  A0_ALPHABET,
  A0_FOUR_PHASES,
  A0_GENTLE_LESSONS,
} from "@/lib/a0/phase6-curriculum";

const LEVEL_INDEX: Record<PlacementCefrLevel, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
};

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("Phase 6 Adaptive Placement Simulation (1,000 synthetic users)", () => {
  it("converges in <= 30 items for 100% of 1,000 synthetic users with high accuracy", () => {
    const rand = seededRandom(20261205);
    let withinOneBand = 0;
    let maxItemsObserved = 0;
    let totalItems = 0;

    for (let u = 0; u < 1000; u++) {
      // Uniform true ability across [0, 4] (A0..B2)
      const trueAbility = (u % 5);
      let session = createPlacementSession(15, 25);

      while (!session.converged) {
        const itemDiff = Math.max(0, Math.min(4, Math.round(session.theta)));
        // 1PL logistic response probability P(correct) = 1 / (1 + exp(-2.2 * (theta - b)))
        const probCorrect = 1 / (1 + Math.exp(-2.2 * (trueAbility - itemDiff)));
        const correct = rand() < probCorrect;
        session = recordPlacementAnswer(session, correct);
      }

      const result = finalizePlacement(session);
      expect(result.itemCount).toBeLessThanOrEqual(30);
      expect(result.disclaimerUz.toLowerCase()).toContain("taxminiy daraja");

      maxItemsObserved = Math.max(maxItemsObserved, result.itemCount);
      totalItems += result.itemCount;

      const estIdx = LEVEL_INDEX[result.estimatedLevel];
      if (Math.abs(estIdx - trueAbility) <= 1) {
        withinOneBand += 1;
      }
    }

    expect(maxItemsObserved).toBeLessThanOrEqual(30);
    expect(totalItems / 1000).toBeLessThanOrEqual(25);
    expect(withinOneBand / 1000).toBeGreaterThanOrEqual(0.92);
  });
});

describe("Phase 6 CEFR Scoring, Anti-Cheat, A0 Path & Certificates", () => {
  it("maps scores to CEFR via transparent mapping table and validates test duration anti-cheat", () => {
    expect(mapScoreToEstimatedCefr(15, DEFAULT_CEFR_MAPPING).level).toBe("A0");
    expect(mapScoreToEstimatedCefr(42, DEFAULT_CEFR_MAPPING).level).toBe("A1");
    expect(mapScoreToEstimatedCefr(65, DEFAULT_CEFR_MAPPING).level).toBe("A2");
    expect(mapScoreToEstimatedCefr(78, DEFAULT_CEFR_MAPPING).level).toBe("B1");
    expect(mapScoreToEstimatedCefr(93, DEFAULT_CEFR_MAPPING).level).toBe("B2");

    expect(validateTestDuration(1000, 3000, 600).valid).toBe(false);
    expect(validateTestDuration(1000, 1000 + 700_000, 600).reason).toBe("expired");
    expect(validateTestDuration(1000, 1000 + 120_000, 600).valid).toBe(true);
    expect(generateCertificateCode()).toMatch(/^LM-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });

  it("enforces A0 4-phase structure, <=5 words per gentle lesson, and ä ö ü ß highlights", () => {
    expect(A0_FOUR_PHASES).toHaveLength(4);
    expect(A0_GENTLE_LESSONS.every((l) => l.words.length <= 5)).toBe(true);
    const specials = A0_ALPHABET.filter((l) => l.special).map((l) => l.letter);
    expect(specials.join(" ")).toContain("ä");
    expect(specials.join(" ")).toContain("ö");
    expect(specials.join(" ")).toContain("ü");
    expect(specials.join(" ")).toContain("ß");
  });

  it("applies cefr_score_mappings & test_certificates migration with RLS in PGLite", async () => {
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
      await db.exec(await readSql("migrations/202612050005_phase6_cefr_mappings_and_certs.sql"));

      const rows = await db.query<{ level: string }>(
        `select level from public.cefr_score_mappings order by min_score`,
      );
      expect(rows.rows.map((r) => r.level)).toEqual(["A0", "A1", "A2", "B1", "B2"]);
    } finally {
      await db.close();
    }
  });
});
