import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
import {
  checkSlidingRateLimit,
  detectImageMagicMime,
  extractClientIp,
  hasAllowedBrowserOrigin,
  resetSlidingRateLimits,
  serializeJsonLd,
} from "../lib/security/request";

const mockState = vi.hoisted(() => ({
  staff: null as null | {
    user: { id: string; email?: string };
    role: "editor" | "reviewer" | "admin" | "super_admin";
    client: Record<string, unknown>;
  },
  currentUser: null as null | { id: string; email?: string },
  sameOriginAllowed: true,
  rateAllowed: true,
  targetUserRole: "learner",
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [],
    get: () => undefined,
    set: () => undefined,
  }),
}));

vi.mock("../lib/admin/access", () => ({
  staffIdentity: async () => mockState.staff,
}));

vi.mock("../lib/auth/http", () => ({
  sameOrigin: () => mockState.sameOriginAllowed,
  rateLimit: async () => mockState.rateAllowed,
  jsonError: (code: string, status: number) =>
    Response.json({ error: code }, { status }),
  appOrigin: () => "https://app.example",
}));

vi.mock("../lib/learning/server", () => ({
  currentUser: async () => ({
    user: mockState.currentUser,
    client: {},
  }),
}));

vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: mockState.currentUser } }),
    },
  }),
}));

vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({
    from: (table: string) => {
      if (table === "users") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: { role: mockState.targetUserRole },
                error: null,
              }),
            }),
          }),
          update: () => ({
            eq: () => ({
              select: () => ({
                single: async () => ({ data: { id: "u2" }, error: null }),
              }),
            }),
          }),
        };
      }
      if (table === "audit_log") {
        return { insert: async () => ({ error: null }) };
      }
      if (table === "speaking_submissions") {
        return { delete: () => ({ lt: async () => ({ error: null }) }) };
      }
      return {
        select: () => ({
          eq: () => ({
            order: async () => ({ data: [], error: null }),
          }),
        }),
      };
    },
    rpc: async () => ({ data: 1, error: null }),
  }),
}));

import {
  GET as curriculumGet,
  POST as curriculumPost,
  PATCH as curriculumPatch,
} from "../app/api/admin/curriculum/route";
import { POST as resetLeaderboardPost } from "../app/api/cron/reset-leaderboard/route";
import { POST as cleanupMediaPost } from "../app/api/cron/cleanup-media/route";
import { PATCH as adminUsersPatch } from "../app/api/admin/users/route";
import { POST as checkoutPost } from "../app/api/billing/checkout/route";
import { GET as ttsGet } from "../app/api/tts/route";
import { POST as imageTranslatePost } from "../app/api/translate/image/route";
import { POST as testsPost } from "../app/api/tests/route";
import { DELETE as accountDelete } from "../app/api/account/delete/route";

describe("AppSec hardening regressions", () => {
  const prevCronSecret = process.env.CRON_SECRET;
  const prevAdminSecret = process.env.ADMIN_SESSION_SECRET;

  beforeEach(() => {
    mockState.staff = null;
    mockState.currentUser = null;
    mockState.sameOriginAllowed = true;
    mockState.rateAllowed = true;
    mockState.targetUserRole = "learner";
    resetSlidingRateLimits();
    delete process.env.CRON_SECRET;
    delete process.env.ADMIN_SESSION_SECRET;
  });

  afterEach(() => {
    if (prevCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCronSecret;
    if (prevAdminSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = prevAdminSecret;
  });

  it("escapes HTML breakouts inside JSON-LD serialization", () => {
    const out = serializeJsonLd({
      name: '</script><script>alert("xss")</script>',
    });
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c/script\\u003e");
  });

  it("verifies real image magic bytes and rejects SVG/HTML spoofs", () => {
    expect(
      detectImageMagicMime(
        new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]),
      ),
    ).toBe("image/jpeg");
    expect(
      detectImageMagicMime(
        new Uint8Array([
          0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
        ]),
      ),
    ).toBe("image/png");
    const svgBytes = new TextEncoder().encode("<svg onload=alert(1)></svg>");
    expect(detectImageMagicMime(svgBytes)).toBeNull();
  });

  it("rejects cross-site origins and enforces sliding rate limits", () => {
    const evilReq = new Request("https://app.example/api/tutor", {
      method: "POST",
      headers: {
        origin: "https://evil.example",
        "sec-fetch-site": "cross-site",
        "x-vercel-forwarded-for": "198.51.100.4",
      },
    });
    expect(hasAllowedBrowserOrigin(evilReq, { allowMissingOrigin: true })).toBe(
      false,
    );
    expect(extractClientIp(evilReq)).toBe("198.51.100.4");

    expect(checkSlidingRateLimit("unit-k", 2, 60_000).allowed).toBe(true);
    expect(checkSlidingRateLimit("unit-k", 2, 60_000).allowed).toBe(true);
    expect(checkSlidingRateLimit("unit-k", 2, 60_000).allowed).toBe(false);
  });

  it("blocks unauthenticated access to /api/admin/curriculum GET, POST, and PATCH", async () => {
    const reqGet = new NextRequest("https://app.example/api/admin/curriculum");
    const reqPost = new NextRequest(
      "https://app.example/api/admin/curriculum",
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    );
    const reqPatch = new NextRequest(
      "https://app.example/api/admin/curriculum",
      {
        method: "PATCH",
        body: JSON.stringify({ id: "x", status: "published" }),
      },
    );

    expect((await curriculumGet(reqGet)).status).toBe(403);
    expect((await curriculumPost(reqPost)).status).toBe(403);
    expect((await curriculumPatch(reqPatch)).status).toBe(403);
  });

  it("fails closed on cron endpoints when CRON_SECRET is unset or wrong", async () => {
    const unauthReq1 = new NextRequest(
      "https://app.example/api/cron/reset-leaderboard",
      { method: "POST" },
    );
    const unauthReq2 = new NextRequest(
      "https://app.example/api/cron/cleanup-media",
      { method: "POST" },
    );
    expect((await resetLeaderboardPost(unauthReq1)).status).toBe(401);
    expect((await cleanupMediaPost(unauthReq2)).status).toBe(401);

    process.env.CRON_SECRET = "super-secret-cron-token-2026";
    const okReq = new NextRequest(
      "https://app.example/api/cron/reset-leaderboard",
      {
        method: "POST",
        headers: { authorization: "Bearer super-secret-cron-token-2026" },
      },
    );
    expect((await resetLeaderboardPost(okReq)).status).toBe(200);
  });

  it("prevents ordinary admin from promoting to super_admin or editing self/super_admin", async () => {
    mockState.staff = {
      user: { id: "11111111-1111-4111-8111-111111111111", email: "a@b.c" },
      role: "admin",
      client: {},
    };

    const selfEsc = new Request("https://app.example/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({
        userId: "11111111-1111-4111-8111-111111111111",
        role: "super_admin",
      }),
    });
    expect((await adminUsersPatch(selfEsc)).status).toBe(400);

    const promoteOther = new Request("https://app.example/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({
        userId: "22222222-2222-4222-8222-222222222222",
        role: "super_admin",
      }),
    });
    expect((await adminUsersPatch(promoteOther)).status).toBe(403);

    mockState.targetUserRole = "super_admin";
    const editSuper = new Request("https://app.example/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({
        userId: "22222222-2222-4222-8222-222222222222",
        is_blocked: true,
      }),
    });
    expect((await adminUsersPatch(editSuper)).status).toBe(403);
  });

  it("requires authentication and CSRF sameOrigin on billing checkout and account delete", async () => {
    const req = new NextRequest("https://app.example/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ planId: "yearly", provider: "payme" }),
    });
    expect((await checkoutPost(req)).status).toBe(401);

    mockState.sameOriginAllowed = false;
    expect((await checkoutPost(req)).status).toBe(403);
    expect((await accountDelete(req)).status).toBe(403);
  });

  it("rate-limits /api/tts per IP and blocks SVG payloads on /api/translate/image", async () => {
    for (let i = 0; i < 45; i += 1) {
      const r = await ttsGet(
        new NextRequest("https://app.example/api/tts", {
          headers: { "x-vercel-forwarded-for": "203.0.113.55" },
        }),
      );
      expect(r.status).toBe(400); // Empty text hits validation after rate-limit slot consumed
    }
    const blockedTts = await ttsGet(
      new NextRequest("https://app.example/api/tts?text=Hallo", {
        headers: { "x-vercel-forwarded-for": "203.0.113.55" },
      }),
    );
    expect(blockedTts.status).toBe(429);

    const svgReq = new NextRequest("https://app.example/api/translate/image", {
      method: "POST",
      body: JSON.stringify({
        imageDataUrl: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
      }),
    });
    expect((await imageTranslatePost(svgReq)).status).toBe(400);
  });

  it("rejects forged test answers when server quiz HMAC secret is configured", async () => {
    process.env.ADMIN_SESSION_SECRET = "quiz-hmac-test-secret-32chars!!";
    const forgedReq = new NextRequest("https://app.example/api/tests", {
      method: "POST",
      body: JSON.stringify({
        test_id: "dynamic-a1",
        duration_seconds: 12,
        answers: [
          {
            question_id: "A1-q-0",
            selected_answer: "fake",
            correct_answer: "fake",
            answer_token: "forged-token",
          },
        ],
      }),
    });
    const res = await testsPost(forgedReq);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { score: number; percent: number };
    expect(data.score).toBe(0);
    expect(data.percent).toBe(0);
  });
});
