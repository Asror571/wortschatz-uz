import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_POSTHOG_HOST,
  detectIsTestTraffic,
  getPostHogClientConfig,
  resolveAnalyticsEnvironment,
} from "@/lib/analytics/posthog-config";
import {
  extractCampaignAttribution,
  parseCampaignCookieHeader,
  parseTelegramStartParam,
} from "@/lib/analytics/campaign";
import {
  getAnalyticsIdentifiedUserId,
  identifyAnalyticsUser,
  resetAnalyticsDedupeCache,
  resetAnalyticsUser,
  sanitizeAnalyticsProps,
  setAnalyticsContext,
  setAnalyticsTransport,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";

describe("PostHog Analytics Integration — Config, Attribution, Identity, Privacy & Idempotency", () => {
  beforeEach(() => {
    resetAnalyticsDedupeCache();
    setAnalyticsTransport(null);
  });

  it("defaults to US PostHog host (787061) and safely disables when project key is absent", () => {
    expect(DEFAULT_POSTHOG_HOST).toBe("https://us.i.posthog.com");
    const prevKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const prevHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;

    const cfg = getPostHogClientConfig();
    expect(cfg.host).toBe("https://us.i.posthog.com");
    expect(cfg.enabled).toBe(false);
    expect(cfg.key).toBeNull();

    expect(
      resolveAnalyticsEnvironment(undefined, "preview", "production"),
    ).toBe("preview");
    expect(
      resolveAnalyticsEnvironment(undefined, "production", "production"),
    ).toBe("production");

    expect(
      detectIsTestTraffic({
        environment: "production",
        hostname: "wortschatz-uz.vercel.app",
        webdriver: false,
      }),
    ).toBe(false);
    expect(
      detectIsTestTraffic({
        environment: "production",
        hostname: "localhost",
        webdriver: false,
      }),
    ).toBe(true);
    expect(
      detectIsTestTraffic({
        environment: "production",
        hostname: "wortschatz-uz.vercel.app",
        webdriver: true,
      }),
    ).toBe(true);
    expect(
      detectIsTestTraffic({
        environment: "preview",
        hostname: "wortschatz-uz-git-feat.vercel.app",
      }),
    ).toBe(true);

    if (prevKey !== undefined) process.env.NEXT_PUBLIC_POSTHOG_KEY = prevKey;
    if (prevHost !== undefined) process.env.NEXT_PUBLIC_POSTHOG_HOST = prevHost;
  });

  it("enforces strict allowlist and strips PII, initData, tokens, raw queries, and essay/answer text", () => {
    const clean = sanitizeAnalyticsProps({
      platform: "telegram_mini_app",
      environment: "production",
      is_test: false,
      campaign_id: "uz_spring26",
      source: "telegram_mini_app",
      content_variant: "reel_a",
      level: "A0",
      lesson_id: "a0-u1-l1",
      test_id: "a1-lesen-1",
      kind: "mock",
      score: 90,
      path: "/a0?token=secret",
      email: "learner@example.com",
      phone: "+998901234567",
      name: "Aziz",
      display_name: "Azizbek",
      username: "aziz_uz",
      telegram_id: 12345678,
      initData: "query_id=AAH&user=abc&hash=deadbeef",
      token: "eyJhbGciOiJIUzI1NiJ9.payload.sig",
      query: "olma?secret=1",
      essay: "Ich komme aus Usbekistan",
      answer: "der Apfel",
      transcript: "Hallo ich heisse Timur",
      audio: "base64...",
      campaign_id_fake_email: "user@gmail.com",
      lesson_id_jwt: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
    });

    expect(clean).toEqual({
      platform: "telegram_mini_app",
      environment: "production",
      is_test: false,
      campaign_id: "uz_spring26",
      source: "telegram_mini_app",
      content_variant: "reel_a",
      level: "A0",
      lesson_id: "a0-u1-l1",
      test_id: "a1-lesen-1",
      kind: "mock",
      score: 90,
    });
  });

  it("parses allowlisted Web UTM and Telegram startapp parameters cleanly and ignores untrusted tokens", () => {
    const webAttr = extractCampaignAttribution({
      platform: "web",
      searchParams: new URLSearchParams(
        "utm_campaign=uz_a1_launch&utm_source=instagram&utm_content=hook_2&code=oauth_123&token=secret",
      ),
    });
    expect(webAttr).toEqual({
      campaign_id: "uz_a1_launch",
      source: "instagram",
      content_variant: "hook_2",
    });

    const tgCompound = parseTelegramStartParam("a0__c_tg_bot_spring");
    expect(tgCompound.route).toBe("/a0");
    expect(tgCompound.attribution).toEqual({
      campaign_id: "tg_bot_spring",
      source: "telegram_mini_app",
    });

    const tgKv = parseTelegramStartParam("c-uz_vid1_s-tg_channel_v-b2");
    expect(tgKv.route).toBeNull();
    expect(tgKv.attribution).toEqual({
      campaign_id: "uz",
      source: "tg",
      content_variant: "b2",
    });

    const tgDirect = parseTelegramStartParam("camp_ramazon_2026");
    expect(tgDirect.attribution).toEqual({
      campaign_id: "ramazon_2026",
      source: "telegram_mini_app",
    });

    const parsedCookie = parseCampaignCookieHeader(
      `foo=bar; lummeo_attr=${encodeURIComponent(
        JSON.stringify({
          campaign_id: "uz_a1_launch",
          source: "telegram_mini_app",
          content_variant: "hook_2",
        }),
      )}`,
    );
    expect(parsedCookie).toEqual({
      campaign_id: "uz_a1_launch",
      source: "telegram_mini_app",
      content_variant: "hook_2",
    });
  });

  it("emits all 8 events with unified identity, deduplicates retries/reloads via idempotencyKey, and never throws when PostHog fails", () => {
    const captured: Array<{
      event: string;
      props: Record<string, string | number | boolean>;
    }> = [];
    const identified: Array<{
      id: string;
      props?: Record<string, string | number | boolean>;
    }> = [];

    setAnalyticsTransport({
      capture: (event, props) => captured.push({ event, props }),
      identify: (id, props) => identified.push({ id, props }),
      reset: () => identified.push({ id: "__RESET__" }),
    });

    setAnalyticsContext({
      platform: "telegram_mini_app",
      environment: "production",
      is_test: false,
      campaign_id: "tg_uz_01",
      source: "telegram_mini_app",
      content_variant: "card_a",
    });

    // Identify same internal account ID across platforms without PII
    const accountId = "550e8400-e29b-41d4-a716-446655440000";
    identifyAnalyticsUser(accountId);
    identifyAnalyticsUser(accountId); // repeated call should not duplicate identify
    expect(getAnalyticsIdentifiedUserId()).toBe(accountId);
    expect(identified).toHaveLength(1);
    expect(identified[0].id).toBe(accountId);
    expect(identified[0].props).not.toHaveProperty("email");

    // Simulate all required events + duplicate attempts
    expect(
      trackLummeoEvent(
        { name: "lummeo_entry", props: { path: "/tg", entry_mode: "authenticated" } },
        { idempotencyKey: "entry:sess1:telegram_mini_app" },
      ),
    ).toBe(true);
    expect(
      trackLummeoEvent(
        { name: "lummeo_entry", props: { path: "/tg", entry_mode: "authenticated" } },
        { idempotencyKey: "entry:sess1:telegram_mini_app" },
      ),
    ).toBe(false);

    trackLummeoEvent(
      {
        name: "lesson_started",
        props: { lesson_id: "a0-l1", level: "A0", attempt_id: "att_1" },
      },
      { idempotencyKey: "lesson_start:a0-l1:att_1" },
    );

    expect(
      trackLummeoEvent(
        {
          name: "lesson_completed",
          props: {
            lesson_id: "a0-l1",
            level: "A0",
            attempt_id: "att_1",
            score: 100,
            stars: 3,
            offline: false,
          },
        },
        { idempotencyKey: "lesson_completed:att_1" },
      ),
    ).toBe(true);
    // Double-click / retry must NOT double-count completion
    expect(
      trackLummeoEvent(
        {
          name: "lesson_completed",
          props: {
            lesson_id: "a0-l1",
            level: "A0",
            attempt_id: "att_1",
            score: 100,
            stars: 3,
            offline: false,
          },
        },
        { idempotencyKey: "lesson_completed:att_1" },
      ),
    ).toBe(false);

    trackLummeoEvent(
      {
        name: "vocabulary_practice_started",
        props: { lesson_id: "review", level: "A1", total: 10, attempt_id: "v_1" },
      },
      { idempotencyKey: "vocab_start:v_1" },
    );
    trackLummeoEvent(
      {
        name: "vocabulary_practice_completed",
        props: {
          lesson_id: "review",
          level: "A1",
          score: 90,
          correct: 9,
          total: 10,
          attempt_id: "v_1",
        },
      },
      { idempotencyKey: "vocab_done:v_1" },
    );

    trackLummeoEvent(
      {
        name: "mock_started",
        props: { kind: "placement", test_id: "cefr-placement", attempt_id: "p_1" },
      },
      { idempotencyKey: "mock_start:placement:p_1" },
    );
    trackLummeoEvent(
      {
        name: "mock_completed",
        props: {
          kind: "placement",
          test_id: "cefr-placement",
          level: "A2",
          estimated_level: "A2",
          score: 75,
          attempt_id: "p_1",
        },
      },
      { idempotencyKey: "mock_done:placement:p_1" },
    );
    trackAnalyticsFailure("mock", "mock_save_failed", {
      test_id: "a1-lesen-1",
      kind: "mock",
    });

    expect(captured.map((c) => c.event)).toEqual([
      "lummeo_entry",
      "lesson_started",
      "lesson_completed",
      "vocabulary_practice_started",
      "vocabulary_practice_completed",
      "mock_started",
      "mock_completed",
      "learning_flow_failed",
    ]);

    expect(captured[2].props.$insert_id).toBe("lesson_completed:att_1");
    expect(captured[2].props.platform).toBe("telegram_mini_app");
    expect(captured[2].props.campaign_id).toBe("tg_uz_01");
    expect(captured[2].props.is_test).toBe(false);

    resetAnalyticsUser();
    expect(getAnalyticsIdentifiedUserId()).toBeNull();

    // Failing transport never crashes caller
    setAnalyticsTransport({
      capture: () => {
        throw new Error("PostHog network down");
      },
    });
    expect(() =>
      trackLummeoEvent({
        name: "lesson_started",
        props: { lesson_id: "a0-l2", level: "A0" },
      }),
    ).not.toThrow();
  });

  it("verifies provider, .env.example, package.json, and learning flows wire PostHog securely without EU hardcode or raw query leakage", () => {
    const pkgSrc = readFileSync(
      new URL("../package.json", import.meta.url),
      "utf8",
    );
    expect(pkgSrc).toContain('"posthog-js"');
    expect(pkgSrc).toContain('"posthog-node"');

    const envExampleSrc = readFileSync(
      new URL("../.env.example", import.meta.url),
      "utf8",
    );
    expect(envExampleSrc).toContain("NEXT_PUBLIC_POSTHOG_KEY=");
    expect(envExampleSrc).toContain(
      "NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com",
    );
    expect(envExampleSrc).not.toMatch(/phc_[a-zA-Z0-9]{10,}/);

    const providerSrc = readFileSync(
      new URL("../components/analytics/posthog-provider.tsx", import.meta.url),
      "utf8",
    );
    expect(providerSrc).not.toContain('"https://eu.i.posthog.com"');
    expect(providerSrc).not.toContain("query: searchParams?.toString()");
    expect(providerSrc).toContain("autocapture: false");
    expect(providerSrc).toContain("lummeo_entry");
    expect(providerSrc).toContain("identifyAnalyticsUser");

    const lessonRunnerSrc = readFileSync(
      new URL("../components/lesson-engine/lesson-runner.tsx", import.meta.url),
      "utf8",
    );
    expect(lessonRunnerSrc).toContain("lesson_started");
    expect(lessonRunnerSrc).toContain("lesson_completed");
    expect(lessonRunnerSrc).toContain("lesson_save_failed");

    const mockRunnerSrc = readFileSync(
      new URL("../components/tests/mock-station-runner.tsx", import.meta.url),
      "utf8",
    );
    expect(mockRunnerSrc).toContain("mock_started");
    expect(mockRunnerSrc).toContain("mock_completed");
    expect(mockRunnerSrc).toContain("saveRes.savedOk");
  });
});
