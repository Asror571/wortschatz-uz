import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  clearPanelEntered,
  markPanelEntered,
  PANEL_ENTERED_COOKIE,
} from "@/lib/auth/panel-gate";

describe("Landing page, Light/Dark theme & strict auth-gated panel flow", () => {
  it("sets and clears the lummeo_entered cookie cleanly", () => {
    const cookieJar: Record<string, string> = {};
    const originalDoc = globalThis.document;

    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        set cookie(raw: string) {
          const [pair, ...attrs] = raw.split(";").map((s) => s.trim());
          const [k, v] = pair.split("=");
          if (attrs.some((a) => a.toLowerCase() === "max-age=0")) {
            delete cookieJar[k];
          } else {
            cookieJar[k] = v;
          }
        },
        get cookie() {
          return Object.entries(cookieJar)
            .map(([k, v]) => `${k}=${v}`)
            .join("; ");
        },
      },
    });

    try {
      markPanelEntered();
      expect(cookieJar[PANEL_ENTERED_COOKIE]).toBe("1");
      clearPanelEntered();
      expect(cookieJar[PANEL_ENTERED_COOKIE]).toBeUndefined();
    } finally {
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: originalDoc,
      });
    }
  });

  it("enforces login/registration without any guest bypass on landing, auth, and onboarding", () => {
    const landingSrc = readFileSync(
      new URL("../components/landing/landing-page.tsx", import.meta.url),
      "utf8",
    );
    const authSrc = readFileSync(
      new URL("../components/learning/auth.tsx", import.meta.url),
      "utf8",
    );
    const authFrameSrc = readFileSync(
      new URL("../components/learning/auth-frame.tsx", import.meta.url),
      "utf8",
    );
    const homePageSrc = readFileSync(
      new URL("../app/page.tsx", import.meta.url),
      "utf8",
    );
    const onboardingSrc = readFileSync(
      new URL("../components/onboarding/flow.tsx", import.meta.url),
      "utf8",
    );

    // Landing routes to /register and /login, supports dark/light theme, zero guest shortcuts
    expect(landingSrc).toContain("LumiMascot");
    expect(landingSrc).toContain("Bepul boshlash");
    expect(landingSrc).toContain('href="/register"');
    expect(landingSrc).toContain('href="/login"');
    expect(landingSrc).toContain("useThemeMode");
    expect(landingSrc).toContain("dark:bg-[#0B0A1A]");
    expect(landingSrc).not.toContain('href="/app"');
    expect(landingSrc.toLowerCase()).not.toContain("mehmon");
    expect(landingSrc.toLowerCase()).not.toContain("premium");

    // Auth / Login / Register match BrandMark and have zero guest continuation
    expect(authFrameSrc).toContain("BrandMark");
    expect(authFrameSrc).toContain("useThemeMode");
    expect(authSrc).toContain("/login");
    expect(authSrc).toContain("/register");
    expect(authSrc.toLowerCase()).not.toContain("mehmon sifatida");
    expect(authSrc).not.toContain("tryFirst");

    // Onboarding & "/" require authenticated session
    expect(homePageSrc).toContain("client.auth.getUser()");
    expect(homePageSrc).not.toContain("lummeo_entered");
    expect(onboardingSrc.toLowerCase()).not.toContain("mehmon sifatida");
  });
});
