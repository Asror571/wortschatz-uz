import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { z } from "zod";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdmin: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    }),
  }),
}));

import { POST as tutorPost } from "@/app/api/tutor/route";
import { callLlmJson, resetLlmClientState } from "@/packages/api-client";

describe("OpenAI (gpt-4o-mini) full integration & $5 budget protection", () => {
  const originalKey = process.env.OPENAI_API_KEY;
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
    globalThis.fetch = originalFetch;
    resetLlmClientState();
    vi.restoreAllMocks();
  });

  it("calls OpenAI gpt-4o-mini in /api/tutor with max_tokens cap and caches repeat requests", async () => {
    process.env.OPENAI_API_KEY = "sk-test-unit-mock";
    const capturedBodies: Array<Record<string, unknown>> = [];
    let fetchCalls = 0;

    globalThis.fetch = vi.fn(async (_url, init) => {
      fetchCalls += 1;
      capturedBodies.push(
        JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>,
      );
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  replyDe: "Ich gehe heute nicht ins Kino.",
                  explanationUz:
                    "O‘zbek tilidagi '-ma' qo‘shimchasidan farqli ravishda nemis tilida fe’lni inkor qilish uchun 'nicht' ishlatiladi.",
                  correctionUz: "",
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const req1 = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.99.0.1",
      },
      body: JSON.stringify({
        scenario: "grammar_qa",
        message: "Qachon nicht ishlatamiz OpenAI test?",
      }),
    });

    const res1 = await tutorPost(req1);
    expect(res1.status).toBe(200);
    const json1 = (await res1.json()) as {
      source: string;
      cached: boolean;
      replyDe: string;
      explanationUz: string;
    };
    expect(json1.source).toBe("openai");
    expect(json1.cached).toBe(false);
    expect(json1.replyDe).toContain("nicht");
    expect(capturedBodies[0]?.model).toBe("gpt-4o-mini");
    expect(capturedBodies[0]?.max_tokens).toBe(280);
    expect(fetchCalls).toBe(1);

    // Second identical request hits LRU cache (0 extra OpenAI tokens spent)
    const req2 = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.99.0.1",
      },
      body: JSON.stringify({
        scenario: "grammar_qa",
        message: "Qachon nicht ishlatamiz OpenAI test?",
      }),
    });
    const res2 = await tutorPost(req2);
    const json2 = (await res2.json()) as { source: string; cached: boolean };
    expect(json2.cached).toBe(true);
    expect(json2.source).toBe("cache");
    expect(fetchCalls).toBe(1);
  });

  it("enforces max_tokens cap in shared callLlmJson client (translate, OCR, voice, essay, speaking)", async () => {
    const payloadsSeen: Array<Record<string, unknown>> = [];
    const result = await callLlmJson(
      {
        schema: z.object({ ok: z.boolean() }),
        systemPrompt: "Test",
        userPrompt: "Hello",
        maxTokens: 320,
      },
      async (_endpoint, _apiKey, payload) => {
        payloadsSeen.push(payload);
        return JSON.stringify({ ok: true });
      },
    );

    expect(result.data.ok).toBe(true);
    expect(payloadsSeen[0]?.max_tokens).toBe(320);
  });
});
