"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { z } from "zod";
import { modes, eventSchema } from "../learning/schema";
import { tashkentDay } from "../srs";
const result = z.object({
  correct: z.boolean(),
  score: z.union([z.literal(0), z.literal(0.5), z.literal(1)]),
  issues: z.array(
    z.enum([
      "missingArticle",
      "wrongArticle",
      "nounCapitalization",
      "spellingAlternative",
    ]),
  ),
  expected: z.string(),
});
export const draftSchema = z.object({
  scope: z.string(),
  day: z.string(),
  href: z.string().startsWith("/study/session"),
  stage: z.enum(["intro", "exercise", "feedback"]),
  practice: z.boolean().default(false),
  repair: z.boolean().default(false),
  remaining: z.array(z.uuid()).max(100),
  introductions: z.array(z.uuid()).max(20),
  initialSize: z.number().int().min(1).max(20),
  introTotal: z.number().int().min(0).max(20),
  activeMode: z.enum(modes),
  selectedMode: z.enum([...modes, "auto"]),
  attempts: z.array(z.object({ id: z.uuid(), result })).max(100),
  feedback: result.nullable(),
  assisted_feedback: z.boolean().optional(),
  shown: z.array(z.uuid()).max(100),
  retries: z.record(z.string(), z.number().int().min(0).max(2)),
  reinforced: z.array(z.uuid()),
  pending: eventSchema.nullable(),
});
export type SessionDraft = z.infer<typeof draftSchema>;
type Journey = {
  draft: SessionDraft | null;
  lastMode: string;
  stars: Record<string, string[]>;
  setDraft: (draft: SessionDraft | null) => void;
  setMode: (mode: string) => void;
  star: (scope: string, id: string, on: boolean) => void;
};
const data = z.object({
  draft: draftSchema.nullable(),
  lastMode: z.string(),
  stars: z.record(z.string(), z.array(z.uuid()).max(2000)),
});
export const useJourney = create<Journey>()(
  persist(
    (set) => ({
      draft: null,
      lastMode: "categories",
      stars: {},
      setDraft: (draft) => set({ draft }),
      setMode: (lastMode) => set({ lastMode }),
      star: (scope, id, on) =>
        set((state) => ({
          stars: {
            ...state.stars,
            [scope]: on
              ? [...new Set([...(state.stars[scope] ?? []), id])]
              : (state.stars[scope] ?? []).filter((x) => x !== id),
          },
        })),
    }),
    {
      name: "wortschatz.journey.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ draft, lastMode, stars }) => ({ draft, lastMode, stars }),
      merge: (raw, current) => {
        const parsed = data.safeParse(raw);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
export function resumable(
  draft: SessionDraft | null,
  scope: string,
  now: Date,
) {
  return (
    !!draft &&
    draft.scope === scope &&
    draft.day === tashkentDay(now) &&
    draft.remaining.length > 0
  );
}
