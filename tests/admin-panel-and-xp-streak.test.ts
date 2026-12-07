import { readFileSync } from "fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({}),
}));
vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({}),
}));
vi.mock("../lib/mobile/server", () => ({
  mobileIdentity: async () => null,
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
  }),
}));

describe("Admin auth, XP/Streak persistence, and Hero Lumi redesign", () => {
  it("creates and verifies signed HMAC admin session tokens & passcodes", async () => {
    const prevSecret = process.env.ADMIN_SESSION_SECRET;
    const prevCode = process.env.ADMIN_ACCESS_CODE;
    const prevEmails = process.env.ADMIN_EMAILS;

    process.env.ADMIN_SESSION_SECRET = "test-super-secret-signing-key-32";
    process.env.ADMIN_ACCESS_CODE = "lummeo-adm-2026";
    process.env.ADMIN_EMAILS = "boss@lummeo.uz,ops@lummeo.uz";

    try {
      const access = await import("../lib/admin/access");
      expect(access.isPasscodeLoginEnabled()).toBe(true);
      expect(access.verifyAdminAccessCode("lummeo-adm-2026")).toBe(true);
      expect(access.verifyAdminAccessCode("wrong-key")).toBe(false);
      expect(access.isAdminEmailAllowlisted("BOSS@lummeo.uz")).toBe(true);
      expect(access.isAdminEmailAllowlisted("user@lummeo.uz")).toBe(false);

      const token = access.createAdminSessionToken({
        sub: "admin-passcode",
        email: "admin@lummeo.uz",
        role: "super_admin",
        method: "passcode",
      });
      expect(token).toBeTruthy();

      const verified = access.verifyAdminSessionToken(token);
      expect(verified?.sub).toBe("admin-passcode");
      expect(verified?.role).toBe("super_admin");
      expect(verified?.method).toBe("passcode");

      // Tampering must fail
      expect(access.verifyAdminSessionToken(`${token}x`)).toBeNull();
    } finally {
      process.env.ADMIN_SESSION_SECRET = prevSecret;
      process.env.ADMIN_ACCESS_CODE = prevCode;
      process.env.ADMIN_EMAILS = prevEmails;
    }
  });

  it("places /admin/login outside (protected) layout and guards /admin", () => {
    const layoutSrc = readFileSync(
      new URL("../app/admin/(protected)/layout.tsx", import.meta.url),
      "utf8",
    );
    expect(layoutSrc).toContain('redirect("/admin/login?next=/admin")');
    expect(layoutSrc).toContain("getAdminCookieIdentity");

    const loginPageSrc = readFileSync(
      new URL("../app/admin/login/page.tsx", import.meta.url),
      "utf8",
    );
    expect(loginPageSrc).toContain("AdminLoginClient");
  });

  it("syncs daily_stats + streaks with freeze protection on retention update", async () => {
    const { computeUpdatedRetention, defaultRetentionState } = await import(
      "../lib/retention/streak-xp-srs"
    );

    const day1 = computeUpdatedRetention(
      defaultRetentionState("2026-12-01"),
      25,
      "2026-12-01",
      1,
    );
    expect(day1.streak).toBe(1);
    expect(day1.totalXp).toBe(25);
    expect(day1.freezes).toBe(1);

    // Miss 1 day -> consume freeze and keep streak advancing!
    const day3 = computeUpdatedRetention(day1, 15, "2026-12-03", 1);
    expect(day3.streak).toBe(2);
    expect(day3.freezes).toBe(0);
    expect(day3.totalXp).toBe(40);
    expect(day3.lastFreezeUsedOn).toBe("2026-12-03");
  });

  it("wires POST /api/xp and fixes xp_events column usage in lesson progress", () => {
    const xpRouteSrc = readFileSync(
      new URL("../app/api/xp/route.ts", import.meta.url),
      "utf8",
    );
    expect(xpRouteSrc).toContain("export async function POST");
    expect(xpRouteSrc).toContain("awardXpEvents");

    const progressSrc = readFileSync(
      new URL("../app/api/lesson/progress/route.ts", import.meta.url),
      "utf8",
    );
    expect(progressSrc).toContain("awardXpEvents");
    expect(progressSrc).not.toContain("client_event_id");

    const shellSrc = readFileSync(
      new URL("../components/learning/shell.tsx", import.meta.url),
      "utf8",
    );
    // Ensure XP pill stays visible on mobile too (no `hidden sm:flex` hiding XP)
    expect(shellSrc).toContain("xp.toLocaleString()} XP");
    expect(shellSrc).not.toContain(
      'className="hidden sm:flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-extrabold',
    );
  });

  it("renders SVG LumiMascot hero stage, natural Uzbek copy, and admin link on Landing Page", () => {
    const landingSrc = readFileSync(
      new URL("../components/landing/landing-page.tsx", import.meta.url),
      "utf8",
    );
    expect(landingSrc).toContain("<LumiMascot");
    expect(landingSrc).toContain('href="/admin/login"');
    expect(landingSrc).not.toContain("Kunlik mashq yo‘lingiz");
    expect(landingSrc).toContain("Bepul boshlash");
  });

  it("enriches admin users endpoint with phones, onboarding answers, XP, and streaks", () => {
    const adminUsersApi = readFileSync(
      new URL("../app/api/admin/users/route.ts", import.meta.url),
      "utf8",
    );
    expect(adminUsersApi).toContain("auth.admin.listUsers");
    expect(adminUsersApi).toContain("onboarding_completed");
    expect(adminUsersApi).toContain("streaks");
    expect(adminUsersApi).toContain("phoneUsers");
    expect(adminUsersApi).toContain("telegram_username");
    expect(adminUsersApi).toContain("getChat");

    const adminUi = readFileSync(
      new URL("../components/admin/platform-admin.tsx", import.meta.url),
      "utf8",
    );
    expect(adminUi).toContain("https://t.me/");
    expect(adminUi).toContain("u.phone");
    expect(adminUi).toContain("u.username");

    const tgSession = readFileSync(
      new URL("../lib/auth/telegram-session.ts", import.meta.url),
      "utf8",
    );
    expect(tgSession).toContain("telegram_username");
  });

  it("includes startup funnel KPIs, DAU/WAU, 360° user drawer, and Telegram DM API", () => {
    const adminUsersApi = readFileSync(
      new URL("../app/api/admin/users/route.ts", import.meta.url),
      "utf8",
    );
    expect(adminUsersApi).toContain("stickyRate");
    expect(adminUsersApi).toContain("churnRiskUsers");
    expect(adminUsersApi).toContain("grantXp");
    expect(adminUsersApi).toContain("grantFreeze");

    const userDetailApi = readFileSync(
      new URL("../app/api/admin/users/[id]/route.ts", import.meta.url),
      "utf8",
    );
    expect(userDetailApi).toContain("xp_events");
    expect(userDetailApi).toContain("daily_stats");

    const tgDmApi = readFileSync(
      new URL("../app/api/admin/telegram-message/route.ts", import.meta.url),
      "utf8",
    );
    expect(tgDmApi).toContain("TELEGRAM_DM");
    expect(tgDmApi).toContain("sendMessage");

    const drawerSrc = readFileSync(
      new URL("../components/admin/user-detail-drawer.tsx", import.meta.url),
      "utf8",
    );
    expect(drawerSrc).toContain("UserDetailDrawer");
    expect(drawerSrc).toContain("Telegramga yuborish");
  });
});
