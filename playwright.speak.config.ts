import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/speak-e2e",
  workers: 1,
  timeout: 90000,
  use: {
    baseURL: "http://127.0.0.1:3015",
    viewport: { width: 360, height: 800 },
    launchOptions: {
      executablePath: "/usr/bin/google-chrome",
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        "--autoplay-policy=no-user-gesture-required",
      ],
    },
  },
  reporter: "line",
});
