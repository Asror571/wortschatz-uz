import { describe, expect, it, vi, beforeEach } from "vitest";
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??=
    "dummy-anon-key-placeholder-2026";
  process.env.SUPABASE_SERVICE_ROLE_KEY ??= "dummy-service-role-key";
});
vi.mock("server-only", () => ({}));
const mockAdminDeleteUser = vi.fn();
const mockWordsRows = [
  { id: "w1", lemma: "Apfel", article: "der", translation_uz: "olma" },
  { id: "w2", lemma: "Buch", article: "das", translation_uz: "kitob" },
  { id: "w3", lemma: "Schule", article: "die", translation_uz: "maktab" },
  { id: "w4", lemma: "Wasser", article: "das", translation_uz: "suv" },
  { id: "w5", lemma: "Freund", article: "der", translation_uz: "do'st" },
];
vi.mock("@/lib/supabase/admin", () => ({
  createAdmin: () => ({
    auth: { admin: { deleteUser: mockAdminDeleteUser } },
    rpc: () => Promise.resolve({ data: true, error: null }),
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({ data: [] }),
          limit: () => Promise.resolve({ data: table === "words" ? mockWordsRows : [] }),
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
      delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "user-qa-123" } } }),
      signOut: async () => ({ error: null }),
    },
  }),
}));
import { NextRequest } from "next/server";
import { evaluateGermanTyping } from "@/packages/gamification/typing";
import {
  computePlacementResult,
  createInitialPlacementState,
  type PlacementState,
} from "@/lib/cefr-tests/placement";
import {
  loadSavedSearchWords,
  saveSearchWord,
  toggleSavedSearchWord,
} from "@/lib/search/saved-words-store";
import {
  callLlmJson,
  LlmRateLimitError,
  LlmUnavailableError,
} from "@/packages/api-client";
import { z } from "zod";
import { POST as voiceTranslatePost } from "@/app/api/translate/voice/route";
import { POST as tutorPost } from "@/app/api/tutor/route";
import { GET as testsGet } from "@/app/api/tests/route";
import { DELETE as accountDelete } from "@/app/api/account/delete/route";
import { POST as apiLogoutPost } from "@/app/api/auth/logout/route";
import { GET as adminAuthGet } from "@/app/api/admin/auth/route";
import { resolveGuardedRedirect } from "@/lib/auth/route-guard";
import { proxy } from "@/proxy";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

describe("QA Flows & Real-User Bug Regression Suite", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("evaluateGermanTyping accepts A0 question lemmas even when user omits trailing punctuation (? ! .)", () => {
    const q1 = evaluateGermanTyping("Wie geht es dir", "Wie geht es dir?");
    expect(q1.accepted).toBe(true);
    expect(q1.credit).toBe(1);

    const q2 = evaluateGermanTyping("wer", "Wer?");
    expect(q2.accepted).toBe(true);

    const q3 = evaluateGermanTyping("Wie viel?", "Wie viel?");
    expect(q3.accepted).toBe(true);

    const q4 = evaluateGermanTyping("apfel", "Apfel", {
      article: "der",
      isNoun: true,
    });
    expect(q4.accepted).toBe(true);
    expect(q4.credit).toBe(0.75);
  });

  it("computePlacementResult prevents 1/2 (50%) B2 lucky guess inflation and routes A2-B2 to /roadmap", () => {
    const luckyGuessState: PlacementState = {
      ...createInitialPlacementState(),
      currentLevelIndex: 1, // fell down staircase to A1
      finished: true,
      history: [
        { questionId: "b2-1", level: "B2", skill: "lesen", correct: true, isUnknown: false },
        { questionId: "b2-2", level: "B2", skill: "lesen", correct: false, isUnknown: false },
        { questionId: "b1-1", level: "B1", skill: "lesen", correct: false, isUnknown: false },
        { questionId: "a2-1", level: "A2", skill: "lesen", correct: false, isUnknown: false },
        { questionId: "a1-1", level: "A1", skill: "lesen", correct: true, isUnknown: false },
        { questionId: "a1-2", level: "A1", skill: "hoeren", correct: true, isUnknown: false },
      ],
    };
    const inflatedGuard = computePlacementResult(luckyGuessState);
    expect(inflatedGuard.estimatedLevel).toBe("A1");

    const solidB1State: PlacementState = {
      ...createInitialPlacementState(),
      currentLevelIndex: 3,
      finished: true,
      history: [
        { questionId: "a1-1", level: "A1", skill: "lesen", correct: true, isUnknown: false },
        { questionId: "a1-2", level: "A1", skill: "hoeren", correct: true, isUnknown: false },
        { questionId: "a2-1", level: "A2", skill: "lesen", correct: true, isUnknown: false },
        { questionId: "a2-2", level: "A2", skill: "hoeren", correct: true, isUnknown: false },
        { questionId: "b1-1", level: "B1", skill: "lesen", correct: true, isUnknown: false },
        { questionId: "b1-2", level: "B1", skill: "hoeren", correct: true, isUnknown: false },
        { questionId: "b1-3", level: "B1", skill: "lesen", correct: false, isUnknown: false },
      ],
    };
    const b1Res = computePlacementResult(solidB1State);
    expect(b1Res.estimatedLevel).toBe("B1");
    expect(b1Res.recommendedHref).toBe("/roadmap?level=B1");
  });

  it("saveSearchWord is idempotent and never accidentally removes previously saved words", () => {
    const ls = createMemoryStorage();
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window: unknown }).window = {
      localStorage: ls,
      dispatchEvent: () => true,
    };

    try {
      const first = saveSearchWord({
        id: "essay-apfel",
        lemma: "der Apfel",
        pos: "Ot",
        cefr: "A1",
        translationUz: "olma",
      });
      expect(first.added).toBe(true);
      expect(first.items).toHaveLength(1);

      const second = saveSearchWord({
        id: "essay-apfel",
        lemma: "der Apfel",
        pos: "Ot",
        cefr: "A1",
        translationUz: "olma",
      });
      expect(second.added).toBe(false);
      expect(loadSavedSearchWords()).toHaveLength(1);

      const toggled = toggleSavedSearchWord({
        id: "essay-apfel",
        lemma: "der Apfel",
        pos: "Ot",
        cefr: "A1",
        translationUz: "olma",
      });
      expect(toggled.saved).toBe(false);
      expect(loadSavedSearchWords()).toHaveLength(0);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it("callLlmJson propagates LlmRateLimitError (429) and LlmUnavailableError (5xx) without retrying/wrapping into 502", async () => {
    const schema = z.object({ ok: z.boolean() });
    const prevFetch = globalThis.fetch;

    try {
      let calls = 0;
      process.env.OPENAI_API_KEY = "test-qa-key";
      globalThis.fetch = vi.fn(async () => {
        calls += 1;
        return new Response("rate limited", { status: 429 });
      }) as typeof fetch;

      await expect(
        callLlmJson({
          schema,
          userKey: "qa-429-test",
          systemPrompt: "test",
          userPrompt: "429 case",
        }),
      ).rejects.toBeInstanceOf(LlmRateLimitError);
      expect(calls).toBe(1);

      calls = 0;
      globalThis.fetch = vi.fn(async () => {
        calls += 1;
        return new Response("upstream down", { status: 503 });
      }) as typeof fetch;

      await expect(
        callLlmJson({
          schema,
          userKey: "qa-503-test",
          systemPrompt: "test",
          userPrompt: "503 case",
        }),
      ).rejects.toBeInstanceOf(LlmUnavailableError);
      expect(calls).toBe(1);
    } finally {
      delete process.env.OPENAI_API_KEY;
      globalThis.fetch = prevFetch;
    }
  });

  it("POST /api/translate/voice avoids Uzbek TTS URL on uz-de preview fallback", async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.LLM_API_KEY;
    delete process.env.AI_API_KEY;

    const req = new NextRequest("http://localhost:3000/api/translate/voice", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "127.0.0.10",
      },
      body: JSON.stringify({
        transcript: "Salom do'stim, qalaysiz?",
        direction: "uz-de",
      }),
    });

    const res = await voiceTranslatePost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.source).toBe("preview");
    expect(json.ttsUrl).toBeNull();
    expect(json.germanTextForTts).toBe("");
  });

  it("POST /api/tutor accepts truncated 600-char history entries and returns Uzbek explanation", async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.LLM_API_KEY;
    delete process.env.AI_API_KEY;

    const req = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "127.0.0.11",
      },
      body: JSON.stringify({
        scenario: "grammar_qa",
        message: "Nega der, die, das ishlatiladi?",
        history: [{ role: "tutor", text: "A".repeat(600) }],
      }),
    });

    const res = await tutorPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(typeof json.explanationUz).toBe("string");
    expect(json.explanationUz.length).toBeGreaterThan(5);
  });

  it("GET /api/tests builds tests with multiple-choice options >= 2 per non-article question", async () => {
    const res = await testsGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(Array.isArray(json.tests)).toBe(true);
    expect(json.tests.length).toBeGreaterThan(0);
    for (const test of json.tests) {
      for (const q of test.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("DELETE /api/account/delete propagates real 500 when Supabase deleteUser fails after FK cleanup retry, and clears gate cookies on success", async () => {
    mockAdminDeleteUser.mockResolvedValue({ error: { message: "fk violation" } });
    const failReq = new Request("http://localhost:3000/api/account/delete", {
      method: "DELETE",
      headers: { origin: "http://localhost:3000", host: "localhost:3000" },
    });
    const failRes = await accountDelete(failReq);
    expect(failRes.status).toBe(500);
    expect(mockAdminDeleteUser).toHaveBeenCalledTimes(2);

    mockAdminDeleteUser.mockReset();
    mockAdminDeleteUser.mockResolvedValueOnce({ error: null });
    const okReq = new Request("http://localhost:3000/api/account/delete", {
      method: "DELETE",
      headers: { origin: "http://localhost:3000", host: "localhost:3000" },
    });
    const okRes = await accountDelete(okReq);
    expect(okRes.status).toBe(200);
    const setCookieHeader = okRes.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain("lummeo_entered");
  });

  it("resolveGuardedRedirect never redirects /sw.js or /lummeo-icon.svg when unauthenticated", () => {
    expect(
      resolveGuardedRedirect({
        pathname: "/sw.js",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBeNull();
    expect(
      resolveGuardedRedirect({
        pathname: "/lummeo-icon.svg",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBeNull();
    expect(
      resolveGuardedRedirect({
        pathname: "/tests/verify/LM-TEST-2026",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBeNull();
  });

  it("proxy enforces /admin -> /admin/login redirect without valid lummeo_admin_session and logout clears admin cookie", async () => {
    const anonAdminReq = new NextRequest("https://wortschatz-uz.vercel.app/admin");
    const anonAdminRes = await proxy(anonAdminReq);
    expect(anonAdminRes.status).toBe(307);
    expect(anonAdminRes.headers.get("location")).toContain("/admin/login");

    const forgedAdminReq = new NextRequest("https://wortschatz-uz.vercel.app/admin/stats", {
      headers: { cookie: "lummeo_admin_session=forged.signature" },
    });
    const forgedAdminRes = await proxy(forgedAdminReq);
    expect(forgedAdminRes.status).toBe(307);
    expect(forgedAdminRes.headers.get("location")).toContain("/admin/login");

    const adminAuthCheck = await adminAuthGet(
      new Request("https://wortschatz-uz.vercel.app/api/admin/auth"),
    );
    const adminAuthJson = await adminAuthCheck.json();
    expect(adminAuthJson.authenticated).toBe(false);

    const logoutRes = await apiLogoutPost(
      new Request("https://wortschatz-uz.vercel.app/api/auth/logout", {
        method: "POST",
        headers: {
          origin: "https://wortschatz-uz.vercel.app",
          host: "wortschatz-uz.vercel.app",
        },
      }),
    );
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get("set-cookie") ?? "").toContain("lummeo_admin_session");
  });
});
