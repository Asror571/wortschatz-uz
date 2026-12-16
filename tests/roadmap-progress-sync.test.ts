import { describe, expect, it, vi } from "vitest";

import {
  loadRoadmapProgress,
  saveLessonCompletionLocal,
  syncRoadmapProgressFromServer,
} from "../lib/roadmap/progress-store";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

describe("Roadmap progress server sync (logged-in users stop losing progress across devices)", () => {
  it("merges server progress into localStorage, keeping the higher score/stars/attempts on each side", async () => {
    const ls = createMemoryStorage();
    const prevWindow = (globalThis as { window?: unknown }).window;
    const prevFetch = globalThis.fetch;

    (globalThis as { window: unknown }).window = { localStorage: ls };
    vi.stubGlobal("navigator", { onLine: true });

    try {
      // This device already has a local attempt on lesson A, nothing on lesson B.
      saveLessonCompletionLocal("a0-u1-l1", 70, 1, 10);

      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            ok: true,
            progress: {
              // Server has a *better* result for lesson A (synced from another device)...
              "a0-u1-l1": {
                lessonId: "a0-u1-l1",
                bestScore: 95,
                stars: 3,
                attempts: 2,
                completedAt: "2026-12-01T00:00:00.000Z",
              },
              // ...and a completed lesson B this device has never seen.
              "a0-u1-l2": {
                lessonId: "a0-u1-l2",
                bestScore: 100,
                stars: 3,
                attempts: 1,
                completedAt: "2026-12-01T00:00:00.000Z",
              },
            },
          }),
          { status: 200 },
        )) as unknown as typeof fetch;

      const merged = await syncRoadmapProgressFromServer();

      expect(merged["a0-u1-l1"].bestScore).toBe(95);
      expect(merged["a0-u1-l1"].stars).toBe(3);
      expect(merged["a0-u1-l1"].attempts).toBe(2);
      expect(merged["a0-u1-l2"].bestScore).toBe(100);

      // Merge result must actually be persisted back to localStorage.
      expect(loadRoadmapProgress()["a0-u1-l2"].bestScore).toBe(100);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
      vi.unstubAllGlobals();
      globalThis.fetch = prevFetch;
    }
  });

  it("keeps the local record when it is ahead of the server (e.g. server write failed earlier)", async () => {
    const ls = createMemoryStorage();
    const prevWindow = (globalThis as { window?: unknown }).window;
    const prevFetch = globalThis.fetch;

    (globalThis as { window: unknown }).window = { localStorage: ls };
    vi.stubGlobal("navigator", { onLine: true });

    try {
      saveLessonCompletionLocal("a0-u1-l1", 100, 3, 15);

      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            ok: true,
            progress: {
              "a0-u1-l1": {
                lessonId: "a0-u1-l1",
                bestScore: 40,
                stars: 1,
                attempts: 1,
                completedAt: null,
              },
            },
          }),
          { status: 200 },
        )) as unknown as typeof fetch;

      const merged = await syncRoadmapProgressFromServer();
      expect(merged["a0-u1-l1"].bestScore).toBe(100);
      expect(merged["a0-u1-l1"].stars).toBe(3);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
      vi.unstubAllGlobals();
      globalThis.fetch = prevFetch;
    }
  });

  it("falls back to local progress without throwing when the request fails (e.g. guest or offline)", async () => {
    const ls = createMemoryStorage();
    const prevWindow = (globalThis as { window?: unknown }).window;
    const prevFetch = globalThis.fetch;

    (globalThis as { window: unknown }).window = { localStorage: ls };
    vi.stubGlobal("navigator", { onLine: true });

    try {
      saveLessonCompletionLocal("a0-u1-l1", 70, 1, 10);
      globalThis.fetch = (async () =>
        new Response("", { status: 401 })) as unknown as typeof fetch;

      const merged = await syncRoadmapProgressFromServer();
      expect(merged["a0-u1-l1"].bestScore).toBe(70);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
      vi.unstubAllGlobals();
      globalThis.fetch = prevFetch;
    }
  });
});
