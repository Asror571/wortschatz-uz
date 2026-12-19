import { describe, expect, it } from "vitest";
import {
  buildOfflineTutorReply,
  BURST_MAX_REQUESTS,
  checkTutorRateGuard,
  getCachedTutorReply,
  setCachedTutorReply,
} from "@/lib/tutor/tutor-engine";

describe("Step 6: AI Tutor (Uzbek-Comparative Grammar, Roleplay, Cache & Abuse Guard)", () => {
  it("explains German articles and V2 word order in comparison with Uzbek", () => {
    const art = buildOfflineTutorReply(
      "grammar_qa",
      "Nega bu yerda die ishlatiladi?",
    );
    expect(art.explanationUz).toContain("O‘zbek tilida");
    expect(art.explanationUz).toContain("der");

    const v2 = buildOfflineTutorReply(
      "grammar_qa",
      "Nemis tilida fe’l nega 2-o‘rinda turadi?",
    );
    expect(v2.explanationUz).toContain("2-bo‘lak");
  });

  it("handles all 3 roleplay scenarios and flags lowercase German nouns gently", () => {
    const shop = buildOfflineTutorReply("dokonda", "ich möchte brot kaufen");
    expect(shop.replyDe).toBeTruthy();
    expect(shop.correctionUz).toContain("katta harf");

    const doc = buildOfflineTutorReply("shifokorda", "Ich habe Fieber.");
    expect(doc.replyDe).toContain("Beschwerden");

    const job = buildOfflineTutorReply("ish_suhbati", "Ich heiße Sardor.");
    expect(job.replyDe).toContain("Firma");
  });

  it("caches normalized questions and enforces polite rate guard with zero Premium wording", () => {
    const sample = { explanationUz: "Test javob" };
    setCachedTutorReply("grammar_qa", "  Nega   DIE? ", sample);
    expect(getCachedTutorReply("grammar_qa", "nega die?")).toEqual(sample);

    const actor = `test-actor-${Date.now()}`;
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < BURST_MAX_REQUESTS; i++) {
      expect(checkTutorRateGuard(actor, t0 + i * 100).allowed).toBe(true);
    }
    const blocked = checkTutorRateGuard(actor, t0 + 500);
    expect(blocked.allowed).toBe(false);
    expect(blocked.politeMessageUz).toBeTruthy();
    expect(blocked.politeMessageUz?.toLowerCase()).not.toContain("premium");
  });

  it("keeps the reply cache separate per learner level, so an A0 and a B2 learner never get each other's cached reply", () => {
    const beginnerReply = { explanationUz: "Oddiy javob" };
    const advancedReply = { explanationUz: "Murakkab javob" };
    setCachedTutorReply(
      "dokonda",
      "Ich möchte Brot kaufen.",
      beginnerReply,
      "A0",
    );
    setCachedTutorReply(
      "dokonda",
      "Ich möchte Brot kaufen.",
      advancedReply,
      "B2",
    );

    expect(
      getCachedTutorReply("dokonda", "Ich möchte Brot kaufen.", "A0"),
    ).toEqual(beginnerReply);
    expect(
      getCachedTutorReply("dokonda", "Ich möchte Brot kaufen.", "B2"),
    ).toEqual(advancedReply);
  });
});
