import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyTelegramWebAppInitData } from "../lib/auth/telegram";

function signInitData(
  paramsObj: Record<string, string>,
  botToken: string,
): string {
  const entries = Object.entries(paramsObj).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const check = entries.map(([k, v]) => `${k}=${v}`).join("\n");
  const secretKey = createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();
  const hash = createHmac("sha256", secretKey).update(check).digest("hex");
  const sp = new URLSearchParams({ ...paramsObj, hash });
  return sp.toString();
}

describe("Telegram Mini App initData verification", () => {
  const token = "123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11";

  it("verifies valid initData cryptographically", () => {
    const now = new Date("2026-12-02T07:00:00Z");
    const authDate = String(Math.floor(now.getTime() / 1000) - 30);
    const initData = signInitData(
      {
        auth_date: authDate,
        query_id: "AAHdF6IQAAAAAN0XohDhrOrc",
        user: JSON.stringify({
          id: 987654321,
          first_name: "Asror",
          last_name: "Karimov",
          username: "asror_uz",
        }),
      },
      token,
    );

    const parsed = verifyTelegramWebAppInitData(initData, token, now);
    expect(parsed.id).toBe("987654321");
    expect(parsed.first_name).toBe("Asror");
    expect(parsed.username).toBe("asror_uz");
  });

  it("rejects tampered initData signature", () => {
    const now = new Date("2026-12-02T07:00:00Z");
    const authDate = String(Math.floor(now.getTime() / 1000) - 10);
    const initData = signInitData(
      {
        auth_date: authDate,
        user: JSON.stringify({ id: 987654321, first_name: "Asror" }),
      },
      token,
    ).replace("Asror", "Spoofed");

    expect(() =>
      verifyTelegramWebAppInitData(initData, token, now),
    ).toThrowError(/Invalid Telegram Mini App signature/);
  });

  it("rejects expired auth_date", () => {
    const now = new Date("2026-12-02T07:00:00Z");
    const authDate = String(Math.floor(now.getTime() / 1000) - 90000);
    const initData = signInitData(
      {
        auth_date: authDate,
        user: JSON.stringify({ id: 987654321, first_name: "Asror" }),
      },
      token,
    );

    expect(() =>
      verifyTelegramWebAppInitData(initData, token, now),
    ).toThrowError(/Expired Telegram Mini App session/);
  });
});
