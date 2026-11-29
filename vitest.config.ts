import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@": new URL(".", import.meta.url).pathname } },
  // Keep database tests deterministic while the local Android emulator is running.
  test: { maxWorkers: 2, include: ["tests/**/*.test.ts", "mobile/tests/**/*.test.ts"], testTimeout: 30000, hookTimeout: 30000 },
});
