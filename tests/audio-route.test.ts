import { it, expect, vi } from "vitest";
const mock = vi.hoisted(() => ({ user: true }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [{ name: "sb-test" }] }),
}));
vi.mock("../lib/auth/http", () => ({
  jsonError: (error: string, status: number) =>
    Response.json({ error }, { status }),
}));
vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: mock.user ? { id: "test" } : null },
      }),
    },
    from: () => {
      const c = {
        select: () => c,
        eq: () => c,
        single: async () => ({
          data: {
            lektion: null,
            audio_word_url: "test.mp3",
            audio_example_url: null,
          },
          error: null,
        }),
      };
      return c;
    },
    storage: {
      from: () => ({
        createSignedUrl: async () => ({
          data: { signedUrl: "https://example.com/test.mp3" },
          error: null,
        }),
      }),
    },
  }),
}));
import { GET } from "../app/api/learn/audio/route";
it("serves visible audio for a topic word with no source lesson", async () => {
  mock.user = true;
  const r = await GET(
    new Request(
      "https://example.com/api/learn/audio?word=10000000-0000-4000-8000-000000000001",
    ),
  );
  expect(r.status).toBe(200);
});
it("does not open non-lesson-one audio to guests", async () => {
  mock.user = false;
  const r = await GET(
    new Request(
      "https://example.com/api/learn/audio?word=10000000-0000-4000-8000-000000000001",
    ),
  );
  expect(r.status).toBe(401);
});
