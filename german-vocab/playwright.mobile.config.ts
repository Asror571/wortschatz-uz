import { defineConfig } from "@playwright/test";
const baseURL = process.env.MOBILE_BASE_URL ?? "http://localhost:8082";
export default defineConfig({
  testDir: "./tests/mobile-e2e",
  outputDir: "./test-results/mobile",
  timeout: 60000,
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: {
    command: "npm --prefix mobile start -- --port 8082 --max-workers 2",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
