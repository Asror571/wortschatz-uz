import { beforeEach, it, expect, vi } from "vitest";
import source from "./fixtures/lesson1.json";
import { wordSchema, eventSchema } from "../lib/learning/schema";
import { initialState } from "../lib/srs";
const mocks = vi.hoisted(() => ({
  results: [] as unknown[],
  visible: true,
  rpc: vi.fn(),
  client: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: async () => ({
          data: mocks.visible ? { id: "visible" } : null,
          error: null,
        }),
      };
      return chain;
    },
  }),
}));
vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({
    from: () => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: async () => ({ data: mocks.results.shift(), error: null }),
        single: async () => ({ data: mocks.results.shift(), error: null }),
        limit: async () => ({ data: mocks.results.shift(), error: null }),
      };
      return chain;
    },
    rpc: mocks.rpc,
  }),
}));
import { persistReview } from "../lib/learning/server";
const word = wordSchema.parse(source.find((w) => w.article));
const event = eventSchema.parse({
  id: "30000000-0000-4000-8000-000000000001",
  word_id: word.id,
  mode: "typing",
  answer: word.lemma,
  created_at: "2026-11-16T10:00:00Z",
  response_ms: 2000,
});
const state = {
  ...initialState(new Date("2026-11-16T10:00:00Z")),
  word_id: word.id,
  revision: 0,
  last_reviewed_at: "2026-11-16T10:00:00Z",
};
beforeEach(() => {
  mocks.visible = true;
  mocks.results = [];
  mocks.rpc.mockReset();
  mocks.rpc.mockResolvedValue({ data: "saved", error: null });
});
it("regrades raw answers and never trusts the browser to declare correctness", async () => {
  mocks.results = [word, { settings: {} }, null];
  const result = await persistReview("user", event);
  expect(result.status).toBe("saved");
  expect(result.result?.issues).toEqual(["missingArticle"]);
  expect(mocks.rpc).toHaveBeenCalledWith(
    "commit_word_review",
    expect.objectContaining({
      p_correct: false,
      p_expected_revision: -1,
      p_state: expect.objectContaining({ box: 1, lapses: 1 }),
    }),
  );
});
it("account strictness cannot be weakened by a client event", async () => {
  const candidate = { ...word, lemma: "Brötchen", article: "das" };
  mocks.results = [candidate, { settings: { typing_mode: "strict" } }, null];
  const result = await persistReview("user", {
    ...event,
    answer: "das Broetchen",
    typing_mode: "lenient",
  });
  expect(result.result?.correct).toBe(false);
});
it("never merges guest progress for later lessons", async () => {
  mocks.results = [{ ...word, lektion: 2 }];
  expect((await persistReview("user", event, true)).status).toBe("excluded");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it("does not regress existing account-owned progress during guest merge", async () => {
  mocks.results = [
    word,
    { settings: {} },
    state,
    null,
    [{ id: "account-log" }],
  ];
  expect((await persistReview("user", event, true)).status).toBe("existing");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it("can replay all guest events for a newly merged word", async () => {
  mocks.results = [
    word,
    { settings: {} },
    state,
    null,
    [],
    [{ id: "guest-log" }],
  ];
  expect((await persistReview("user", event, true)).status).toBe("saved");
  expect(mocks.rpc).toHaveBeenCalledWith(
    "commit_word_review",
    expect.objectContaining({ p_origin: "guest" }),
  );
});
it("deduplicates guest retries before advancing SRS", async () => {
  mocks.results = [word, { settings: {} }, state, { id: "already-saved" }];
  expect((await persistReview("user", event, true)).status).toBe("duplicate");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it("retries optimistic concurrency conflicts against the latest state", async () => {
  mocks.results = [word, { settings: {} }, null, state];
  mocks.rpc
    .mockResolvedValueOnce({ data: "conflict", error: null })
    .mockResolvedValueOnce({ data: "saved", error: null });
  expect((await persistReview("user", event)).status).toBe("saved");
  expect(mocks.rpc).toHaveBeenCalledTimes(2);
  expect(mocks.rpc.mock.calls[1][1].p_expected_revision).toBe(0);
});
it("does not return a second advancement on duplicate account events", async () => {
  mocks.results = [word, { settings: {} }, state];
  mocks.rpc.mockResolvedValue({ data: "duplicate", error: null });
  expect((await persistReview("user", event)).state).toEqual(state);
});
it("never writes a withdrawn word", async () => {
  mocks.results = [null];
  expect((await persistReview("user", event)).status).toBe("unpublished");
  expect(mocks.rpc).not.toHaveBeenCalled();
});

it("cannot grade or reveal a published word hidden by caller RLS", async () => {
  mocks.visible = false;
  mocks.results = [word];
  expect((await persistReview("user", event)).status).toBe("unpublished");
  expect(mocks.rpc).not.toHaveBeenCalled();
  expect(mocks.results).toHaveLength(1);
});

it("new assessments are scheduled on the server with SM-2, never from client intervals", async () => {
  mocks.results = [word, { settings: {} }, null];
  await persistReview("user", {
    ...event,
    scheduler_version: "sm2-v1",
    answer: `${word.article} ${word.lemma}`,
  });
  expect(mocks.rpc).toHaveBeenCalledWith(
    "commit_word_review",
    expect.objectContaining({
      p_state: expect.objectContaining({
        sm2: { ease: 2.5, interval: 1, repetitions: 1 },
      }),
    }),
  );
});
it("assisted correct typing is recorded but does not promote retention", async () => {
  mocks.results = [word, { settings: {} }, null];
  await persistReview("user", {
    ...event,
    scheduler_version: "sm2-v1",
    assisted: true,
    answer: `${word.article} ${word.lemma}`,
  });
  expect(mocks.rpc).toHaveBeenCalledWith(
    "commit_word_review",
    expect.objectContaining({
      p_correct: true,
      p_state: expect.objectContaining({
        mastered: false,
        lapses: 0,
        sm2: expect.objectContaining({ interval: 0, repetitions: 0 }),
      }),
    }),
  );
});

it("durably passes assisted rating evidence to the atomic review transaction", async () => {
  mocks.results = [word, { settings: {} }, null];
  await persistReview("user", {
    ...event,
    scheduler_version: "sm2-v1",
    assisted: true,
    answer: `${word.article} ${word.lemma}`,
  });
  expect(mocks.rpc).toHaveBeenCalledWith(
    "commit_word_review",
    expect.objectContaining({
      p_state: expect.objectContaining({
        evidence: { scheduler_version: "sm2-v1", assisted: true, quality: 2 },
      }),
    }),
  );
});
