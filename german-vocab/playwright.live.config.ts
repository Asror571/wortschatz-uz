import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ??
  process.env.APP_URL ??
  "http://localhost:3001";
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(baseURL).hostname))
  throw new Error("Live pilot tests are local-only.");
export default defineConfig({
  testDir: "./tests/live",
  workers: 1,
  use: {
    baseURL,
    ...devices["Pixel 5"],
    viewport: { width: 360, height: 800 },
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ??
        (existsSync("/opt/google/chrome/chrome")
          ? "/opt/google/chrome/chrome"
          : undefined),
    },
  },
  webServer: {
    command: `npm run dev -- --port ${new URL(baseURL).port || 3001}`,
    url: baseURL,
    reuseExistingServer: true,
  },
});
