import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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
      resolve(process.cwd(), "components/landing/landing-page.tsx"),
      "utf8",
    );
    const authSrc = readFileSync(
      resolve(process.cwd(), "components/learning/auth.tsx"),
      "utf8",
    );
    const authFrameSrc = readFileSync(
      resolve(process.cwd(), "components/learning/auth-frame.tsx"),
      "utf8",
    );
    const homePageSrc = readFileSync(
      resolve(process.cwd(), "app/page.tsx"),
      "utf8",
    );
    const onboardingSrc = readFileSync(
      resolve(process.cwd(), "components/onboarding/flow.tsx"),
      "utf8",
    );

    // Landing routes to /register and /login, supports dark/light theme, zero guest shortcuts
    expect(landingSrc).toContain("Nemis tili A0 dan B2 gacha.");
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
