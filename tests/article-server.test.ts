import { beforeEach, it, expect, vi } from "vitest";
import source from "./fixtures/article-nouns.json";
import { wordSchema } from "../lib/learning/schema";
import { articleEventSchema, gameSchema } from "../lib/articles/schema";
const mock = vi.hoisted(() => ({
  results: [] as unknown[],
  visible: true,
  rpc: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: async () => ({
          data: mock.visible ? { id: "visible" } : null,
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
      const chain: Record<string, unknown> = {};
      for (const key of [
        "select",
        "eq",
        "maybeSingle",
        "single",
        "limit",
        "like",
      ])
        chain[key] = () => chain;
      chain.then = (resolve: (value: unknown) => void) =>
        resolve({ data: mock.results.shift(), error: null });
      return chain;
    },
    rpc: mock.rpc,
  }),
}));
import { persistArticle } from "../lib/articles/server";
const word = wordSchema.parse(source[0]);
const event = articleEventSchema.parse({
  id: "76000000-0000-4000-8000-000000000001",
  word_id: word.id,
  mode: "article_sprint",
  answer: "der",
  created_at: "2026-11-16T10:00:00Z",
  response_ms: 1000,
});
const game = gameSchema.parse({
  id: "77000000-0000-4000-8000-000000000001",
  mode: "article_sprint",
  word_ids: [word.id],
  current_index: 0,
  started_at: "2026-11-16T10:00:00Z",
  ends_at: "2026-11-16T10:01:00Z",
  reveal_until: null,
  finished_at: null,
  correct_streak: 0,
  correct_count: 0,
  answer_count: 0,
  xp: 0,
  revision: 0,
});
beforeEach(() => {
  mock.visible = true;
  mock.results = [];
  mock.rpc.mockReset();
  mock.rpc.mockResolvedValue({ data: "saved", error: null });
});
it("grades articles against the published word and calls only the article transaction", async () => {
  mock.results = [
    word,
    [],
    [],
    game,
    null,
    null,
    { ...game, current_index: 1, answer_count: 1, revision: 1 },
  ];
  const result = await persistArticle("user", event, game.id);
  expect(result.status).toBe("saved");
  expect(result.correct).toBe(false);
  expect(mock.rpc).toHaveBeenCalledWith(
    "commit_article_answer",
    expect.objectContaining({
      p_correct: false,
      p_xp: 0,
      p_state: expect.objectContaining({ box: 1, lapses: 1 }),
    }),
  );
});
it("uses the trusted game streak for the five-answer bonus", async () => {
  mock.results = [
    word,
    [],
    [],
    { ...game, correct_streak: 4 },
    null,
    null,
    { ...game, correct_streak: 5, xp: 20, current_index: 1 },
  ];
  await persistArticle("user", { ...event, answer: word.article! }, game.id);
  expect(mock.rpc).toHaveBeenCalledWith(
    "commit_article_answer",
    expect.objectContaining({ p_xp: 20 }),
  );
});
it("does not accept absent articles, plural-only nouns, or later-lesson guest events", async () => {
  for (const candidate of [
    { ...word, article: null },
    { ...word, pl_only: true },
    { ...word, lektion: 2 },
  ]) {
    mock.results = [candidate];
    expect((await persistArticle("user", event, null, true)).status).toBe(
      "invalid",
    );
  }
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("suffix game rejects words without a matching published suffix rule", async () => {
  mock.results = [
    word,
    [],
    [],
    { ...game, mode: "article_suffix" },
    null,
    null,
  ];
  expect(
    (
      await persistArticle(
        "user",
        { ...event, mode: "article_suffix" },
        game.id,
      )
    ).status,
  ).toBe("unavailable");
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("a duplicate event returns the committed verdict without awarding twice", async () => {
  mock.results = [
    word,
    [],
    [],
    game,
    null,
    {
      word_id: word.id,
      mode: event.mode,
      article_session_id: game.id,
      correct: false,
    },
  ];
  const result = await persistArticle("user", event, game.id);
  expect(result).toMatchObject({
    status: "duplicate",
    xp_delta: 0,
    correct: false,
  });
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("guest merge preserves account-owned article state", async () => {
  const state = {
    word_id: word.id,
    box: 4,
    due_at: "2026-11-23T19:00:00Z",
    correct_streak: 3,
    lapses: 0,
    first_seen_at: "2026-11-16T10:00:00Z",
    last_reviewed_at: "2026-11-16T10:00:00Z",
    mastered: false,
    revision: 3,
  };
  mock.results = [word, [], [], state, null, [{ origin: "account" }]];
  expect((await persistArticle("user", event, null, true)).status).toBe(
    "existing",
  );
  expect(mock.rpc).not.toHaveBeenCalled();
});

it("rejects hidden internal words before privileged article grading or guest merge", async () => {
  mock.visible = false;
  mock.results = [word];
  expect((await persistArticle("user", event, null, true)).status).toBe(
    "unavailable",
  );
  expect(mock.rpc).not.toHaveBeenCalled();
  expect(mock.results).toHaveLength(1);
});
