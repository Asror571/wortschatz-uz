import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  clearPanelEntered,
  markPanelEntered,
  PANEL_ENTERED_COOKIE,
} from "@/lib/auth/panel-gate";

describe("Landing page & panel entry gate", () => {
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

  it("ships an Uzbek Ustozation-inspired LandingPage with zero Premium paywall copy", () => {
    const src = readFileSync(
      resolve(process.cwd(), "components/landing/landing-page.tsx"),
      "utf8",
    );
    expect(src).toContain("Nemis tili A0 dan B2 gacha.");
    expect(src).toContain('href="/onboarding"');
    expect(src).toContain('href="/login"');
    expect(src).toContain('href="/app"');
    expect(src).toContain('href="/tutor"');
    expect(src.toLowerCase()).not.toContain("premium");
  });
});
