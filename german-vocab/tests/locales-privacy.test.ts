import { it, expect } from "vitest";
import { safeError } from "../lib/observability/privacy";
import { parseLocale } from "../lib/i18n/locales";
it("unknown locale values never select arbitrary files", () => {
  expect(parseLocale("../secrets")).toBe("uz");
  expect(parseLocale("ru")).toBe("ru");
});
it("error monitoring reconstructs payloads without private data", () => {
  const source = {
    event_id: "safe-id",
    message: "password SECRET",
    user: { email: "private@example.com" },
    request: {
      headers: { authorization: "Bearer SECRET" },
      url: "https://app.test?token=SECRET",
    },
    breadcrumbs: [{ message: "private answer" }],
    exception: {
      values: [
        {
          type: "TypeError",
          value: "SECRET",
          stacktrace: {
            frames: [
              {
                filename: "/home/private/code.ts?token=SECRET",
                lineno: 12,
                vars: { secret: "SECRET" },
              },
            ],
          },
        },
      ],
    },
  };
  const result = JSON.stringify(safeError(source));
  expect(result).not.toContain("SECRET");
  expect(result).not.toContain("private");
  expect(result).not.toContain("email");
  expect(result).toContain("code.ts");
  expect(result).toContain("Application error");
});
