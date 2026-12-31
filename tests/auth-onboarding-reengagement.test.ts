import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import {
  isPublicLearnerRoute,
  resolveGuardedRedirect,
} from "@/lib/auth/route-guard";
import {
  emailAuthActionSchema,
  emailCredentials,
  emailForgotSchema,
  emailPasswordUpdateSchema,
} from "@/lib/auth/email";
import {
  canSendWithinFrequencyCap,
  isTashkentQuietHours,
  pickMessageVariant,
} from "@/lib/telegram/policy";
import { hashDeepLinkToken } from "@/lib/auth/token-hash";

describe("Auth Audit, Onboarding Route Guard, DB Migration & Telegram Re-engagement", () => {
  it("enforces strict route guard: unauthenticated -> /login?next=..., unfinished onboarding -> /onboarding", () => {
    expect(isPublicLearnerRoute("/welcome")).toBe(true);
    expect(isPublicLearnerRoute("/login")).toBe(true);
    expect(isPublicLearnerRoute("/register")).toBe(true);
    expect(isPublicLearnerRoute("/tg")).toBe(true);
    expect(isPublicLearnerRoute("/auth/magic-bot")).toBe(true);
    expect(isPublicLearnerRoute("/roadmap")).toBe(false);
    expect(isPublicLearnerRoute("/onboarding")).toBe(false);

    // Level test hub stays open to guests, so Telegram/Instagram traffic can
    // try it before signing up.
    expect(isPublicLearnerRoute("/tests")).toBe(true);
    expect(isPublicLearnerRoute("/tests/cefr")).toBe(true);
    expect(isPublicLearnerRoute("/tests/placement")).toBe(true);
    expect(isPublicLearnerRoute("/tests/verify/LM-TEST-2026")).toBe(true);

    // Public static video/audio files must stay fetchable with no auth
    // cookie (e.g. Telegram's sendVideo fetches by URL) - regression for a
    // bug where /videos/*.mp4 302'd to /login, so the daily channel-post
    // cron's sendVideo call failed with "failed to get HTTP URL content".
    expect(isPublicLearnerRoute("/videos/hoeren-a1-transport-uz.mp4")).toBe(
      true,
    );
    expect(
      isPublicLearnerRoute("/videos/hoeren-a1-transport-uz-poster.jpg"),
    ).toBe(true);

    expect(
      resolveGuardedRedirect({
        pathname: "/tests",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBeNull();

    // Unauthenticated guest on "/" stays on landing page, on "/roadmap" goes to "/login?next=%2Froadmap"
    expect(
      resolveGuardedRedirect({
        pathname: "/",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBeNull();
    expect(
      resolveGuardedRedirect({
        pathname: "/roadmap",
        search: "?level=A1",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBe("/login?next=%2Froadmap%3Flevel%3DA1");

    // Signed-in user with incomplete onboarding goes to /onboarding from protected routes
    expect(
      resolveGuardedRedirect({
        pathname: "/a0",
        isAuthenticated: true,
        onboardingCompleted: false,
      }),
    ).toBe("/onboarding");
    expect(
      resolveGuardedRedirect({
        pathname: "/onboarding",
        isAuthenticated: true,
        onboardingCompleted: false,
      }),
    ).toBeNull();

    // Signed-in user with completed onboarding goes to / from /onboarding unless ?edit=1
    expect(
      resolveGuardedRedirect({
        pathname: "/onboarding",
        isAuthenticated: true,
        onboardingCompleted: true,
      }),
    ).toBe("/");
    expect(
      resolveGuardedRedirect({
        pathname: "/onboarding",
        isAuthenticated: true,
        onboardingCompleted: true,
        allowEditOnboarding: true,
      }),
    ).toBeNull();
  });

  it("validates email login, register, password reset, and update password payloads", () => {
    expect(
      emailCredentials.safeParse({
        intent: "login",
        email: "user@example.com",
        password: "123",
      }).success,
    ).toBe(true);
    expect(
      emailForgotSchema.safeParse({
        intent: "forgot",
        email: "user@example.com",
      }).success,
    ).toBe(true);
    expect(
      emailPasswordUpdateSchema.safeParse({
        intent: "updatePassword",
        password: "short",
      }).success,
    ).toBe(false);
    expect(
      emailAuthActionSchema.safeParse({
        intent: "updatePassword",
        password: "StrongPassword2026!",
      }).success,
    ).toBe(true);
  });

  it("enforces Tashkent quiet hours (22:00-08:00 UTC+5), 1/day + 3/week frequency caps, and variant rotation", () => {
    // 17:30 UTC == 22:30 Tashkent -> quiet hours ON
    expect(isTashkentQuietHours(new Date("2026-12-08T17:30:00Z"))).toBe(true);
    // 02:59 UTC == 07:59 Tashkent -> quiet hours ON
    expect(isTashkentQuietHours(new Date("2026-12-08T02:59:00Z"))).toBe(true);
    // 03:00 UTC == 08:00 Tashkent -> quiet hours OFF
    expect(isTashkentQuietHours(new Date("2026-12-08T03:00:00Z"))).toBe(false);
    // 16:59 UTC == 21:59 Tashkent -> quiet hours OFF
    expect(isTashkentQuietHours(new Date("2026-12-08T16:59:00Z"))).toBe(false);

    const now = new Date("2026-12-08T07:00:00Z"); // 12:00 Tashkent
    // Empty history -> allowed
    expect(canSendWithinFrequencyCap([], now)).toEqual({ allowed: true });

    // Already sent today (Tashkent day) -> blocked by daily_cap
    expect(canSendWithinFrequencyCap(["2026-12-08T04:00:00Z"], now)).toEqual({
      allowed: false,
      reason: "daily_cap",
    });

    // 3 messages within past 7 days on different days -> blocked by weekly_cap
    expect(
      canSendWithinFrequencyCap(
        [
          "2026-12-07T07:00:00Z",
          "2026-12-05T07:00:00Z",
          "2026-12-03T07:00:00Z",
        ],
        now,
      ),
    ).toEqual({ allowed: false, reason: "weekly_cap" });

    // Older than 7 days -> allowed
    expect(
      canSendWithinFrequencyCap(
        [
          "2026-11-28T07:00:00Z",
          "2026-11-25T07:00:00Z",
          "2026-12-06T07:00:00Z",
        ],
        now,
      ),
    ).toEqual({ allowed: true });

    const v1 = pickMessageVariant("inactive_2d", "user-uuid-1", now);
    expect(v1.text.length).toBeGreaterThan(20);
    expect(v1.buttonLabel.length).toBeGreaterThan(3);
    expect(v1.targetPath.startsWith("/")).toBe(true);
    expect(hashDeepLinkToken("sample-token")).toMatch(/^[a-f0-9]{64}$/);
  });

  it("applies DB migration 202612080001 cleanly in PGLite and verifies schema, RLS, and idempotency", async () => {
    const db = new PGlite();
    try {
      const readSql = (rel: string) =>
        readFileSync(new URL(`../supabase/${rel}`, import.meta.url), "utf8");
      await db.exec(`
        create role anon nologin;
        create role authenticated nologin;
        create role service_role nologin bypassrls;
        create schema auth;
        create table auth.users (id uuid primary key, email text, phone text, raw_app_meta_data jsonb default '{}', raw_user_meta_data jsonb default '{}');
        create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
        grant usage on schema auth to anon, authenticated;
      `);
      await db.exec(readSql("migrations/202611160001_initial.sql"));
      await db.exec(readSql("migrations/202612020001_auth_rbac_tma.sql"));
      await db.exec(
        readSql("migrations/202612050001_phase1_foundation_schema.sql"),
      );
      await db.exec(
        readSql("migrations/202612080001_auth_onboarding_reengagement.sql"),
      );

      const userId = "11111111-1111-4111-8111-111111111111";
      await db.query(
        `insert into auth.users(id, email, raw_user_meta_data)
         values($1, 'learner@example.com', '{"telegram_id":"99887766","source":"telegram_bot"}'::jsonb)`,
        [userId],
      );

      const uRes = await db.query<{
        telegram_id: string;
        telegram_chat_id: string;
        source: string;
        notifications_enabled: boolean;
        bot_blocked: boolean;
        onboarding_step: number;
      }>(
        "select telegram_id, telegram_chat_id, source, notifications_enabled, bot_blocked, onboarding_step from public.users where id = $1",
        [userId],
      );
      expect(Number(uRes.rows[0]?.telegram_id)).toBe(99887766);
      expect(Number(uRes.rows[0]?.telegram_chat_id)).toBe(99887766);
      expect(uRes.rows[0]?.source).toBe("telegram_bot");
      expect(uRes.rows[0]?.notifications_enabled).toBe(true);
      expect(uRes.rows[0]?.bot_blocked).toBe(false);
      expect(uRes.rows[0]?.onboarding_step).toBe(0);

      // Notification idempotency_key blocks duplicates
      await db.query(
        `insert into public.notification_log(user_id, type, variant, idempotency_key, status)
         values($1, 'welcome', 0, 'welcome:u1', 'delivered')`,
        [userId],
      );
      await expect(
        db.query(
          `insert into public.notification_log(user_id, type, variant, idempotency_key, status)
           values($1, 'welcome', 0, 'welcome:u1', 'delivered')`,
          [userId],
        ),
      ).rejects.toThrow();

      // Anon/authenticated cannot read notification_log or telegram_link_tokens
      for (const role of ["anon", "authenticated"]) {
        await db.exec(`set role ${role}`);
        try {
          await expect(
            db.query("select * from public.notification_log"),
          ).rejects.toThrow(/permission denied/);
          await expect(
            db.query("select * from public.telegram_link_tokens"),
          ).rejects.toThrow(/permission denied/);
        } finally {
          await db.exec("reset role");
        }
      }
    } finally {
      await db.close();
    }
  });

  it("verifies Phone OTP security guards and Bot /stop, /start, and link_<token> webhook wiring", () => {
    const phoneSrc = readFileSync(
      new URL("../app/api/auth/phone/route.ts", import.meta.url),
      "utf8",
    );
    expect(phoneSrc).toContain("sameOrigin");
    expect(phoneSrc).toContain("rateLimit");
    expect(phoneSrc).toContain("is_blocked");

    const webhookSrc = readFileSync(
      new URL("../app/auth/telegram/webhook/route.ts", import.meta.url),
      "utf8",
    );
    expect(webhookSrc).toContain("consumeTelegramLinkToken");
    expect(webhookSrc).toContain('cmd === "stop"');
    expect(webhookSrc).toContain("notifications_enabled: false");
    expect(webhookSrc).toContain("notifications_enabled: true");

    const vercelJson = readFileSync(
      new URL("../vercel.json", import.meta.url),
      "utf8",
    );
    expect(vercelJson).toContain("/api/cron/telegram-reengagement");
  });

  it("blocks all guest learning routes (/study, /tg) and removes SMS OTP from Login", () => {
    expect(isPublicLearnerRoute("/study")).toBe(false);
    expect(isPublicLearnerRoute("/study/session")).toBe(false);
    expect(
      resolveGuardedRedirect({
        pathname: "/study/session",
        isAuthenticated: false,
        onboardingCompleted: false,
      }),
    ).toBe("/login?next=%2Fstudy%2Fsession");

    const authSrc = readFileSync(
      new URL("../components/learning/auth.tsx", import.meta.url),
      "utf8",
    );
    expect(authSrc).not.toContain("PhoneOtpAuth");

    const landingSrc = readFileSync(
      new URL("../components/landing/landing-page.tsx", import.meta.url),
      "utf8",
    );
    expect(landingSrc).not.toContain("/study/session");

    const tgPageSrc = readFileSync(
      new URL("../app/tg/page.tsx", import.meta.url),
      "utf8",
    );
    expect(tgPageSrc).toContain("client.auth.getUser()");
    expect(tgPageSrc).toContain("TgAuthGate");

    const shellSrc = readFileSync(
      new URL("../components/learning/shell.tsx", import.meta.url),
      "utf8",
    );
    expect(shellSrc).not.toContain('"Mehmon"');

    const profileHubSrc = readFileSync(
      new URL("../components/engagement/profile-hub.tsx", import.meta.url),
      "utf8",
    );
    expect(profileHubSrc).not.toContain("Mehmon");
  });
});
