"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { usePreferences } from "@/lib/preferences/store";
import { useOnboarding } from "@/lib/onboarding/store";
import { z } from "zod";
import {
  catalogSchema,
  stateSchema,
  type Catalog,
  type ReviewEvent,
  type Word,
} from "@/lib/learning/schema";
import { evaluate } from "@/lib/learning/exercises";
import {
  GUEST_KEY,
  readGuest,
  guestStates,
  guestDaily,
} from "@/lib/learning/guest";
import {
  ARTICLE_GUEST_KEY,
  readArticleHistory,
  mergeArticleHistory,
} from "@/lib/articles/guest";
import { type SrsState, tashkentDay } from "@/lib/srs";
import type { AnswerResult } from "@/lib/typing/check";
const responseSchema = z.object({
  status: z.enum(["saved", "duplicate"]),
  result: z.object({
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
  }),
  state: stateSchema.nullable().optional(),
  day: z.string().optional(),
});
type LearningContext = {
  now: number;
  catalog: Catalog | null;
  status: "loading" | "ready" | "unavailable";
  events: ReviewEvent[];
  articlePending: number;
  stale: boolean;
  states: Record<string, SrsState>;
  daily: { new_words: number; reviews: number; correct: number };
  refresh: () => Promise<void>;
  save: (word: Word, event: ReviewEvent) => Promise<AnswerResult>;
  merge: () => Promise<boolean>;
};
const Context = createContext<LearningContext | null>(null);
export function LearningProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const staffRoute = usePathname().startsWith("/admin");
  const guestPreferences = usePreferences((s) => s.guest);
  const preferences = useOnboarding((state) => state.profile);
  const [now, setNow] = useState(() => Date.now());
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [status, setStatus] = useState<LearningContext["status"]>("loading");
  const [events, setEvents] = useState<ReviewEvent[]>([]);
  const [articlePending, setArticlePending] = useState(0);
  const pending = useRef(false);
  const [stale, setStale] = useState(false);
  const refresh = useCallback(async () => {
    // Reading the staff workspace must never enroll a learner or start a pilot session.
    if (staffRoute) return;
    try {
      const next = await queryClient.fetchQuery({
        queryKey: ["learning-catalog"],
        staleTime: 0,
        queryFn: async () => {
          let response = await fetch("/api/learn/catalog", {
            cache: "no-store",
          });
          if (!response.ok) throw new Error("unavailable");
          let next = catalogSchema.parse(await response.json());
          if (!next.user && next.internal_pilot_available) {
            const session = await fetch("/api/pilot/session", {
              method: "POST",
            });
            if (!session.ok) throw new Error("pilot");
            response = await fetch("/api/learn/catalog", { cache: "no-store" });
            if (!response.ok) throw new Error("catalog");
            next = catalogSchema.parse(await response.json());
          }
          return next;
        },
      });
      setCatalog(next);
      setStale(false);
      setStatus("ready");
    } catch {
      setStale(true);
      setStatus((current) => (current === "ready" ? "ready" : "unavailable"));
    }
  }, [queryClient, staffRoute]);
  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        setEvents(readGuest(localStorage.getItem(GUEST_KEY)));
      } catch {
        /* Restricted storage: guest saving will show an error. */
      }
      return refresh();
    });
  }, [refresh]);
  useEffect(() => {
    function tick() {
      const time = Date.now();
      setNow(time);
      if (catalog && catalog.day !== tashkentDay(new Date(time)))
        void refresh();
    }
    const timer = setInterval(tick, 30000);
    function visible() {
      if (document.visibilityState === "visible") {
        tick();
        void refresh();
      }
    }
    const offline = () => setStale(true);
    const online = () => void refresh();
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(timer);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [catalog, refresh]);
  useEffect(() => {
    function sync() {
      try {
        setArticlePending(
          readArticleHistory(localStorage.getItem(ARTICLE_GUEST_KEY)).length,
        );
      } catch {
        setArticlePending(0);
      }
    }
    void Promise.resolve().then(sync);
    window.addEventListener("nemischa:article-history", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("nemischa:article-history", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const states = useMemo<Record<string, SrsState>>(
    () =>
      catalog?.user
        ? Object.fromEntries(catalog.states.map((s) => [s.word_id, s]))
        : guestStates(events, catalog?.words ?? []),
    [catalog, events],
  );
  const daily = catalog?.user
    ? catalog.daily
    : guestDaily(events, new Date(now));
  async function save(word: Word, event: ReviewEvent): Promise<AnswerResult> {
    if (pending.current) throw new Error("busy");
    pending.current = true;
    try {
      if (!catalog?.user) {
        if (word.lektion !== 1 || events.length >= 2000)
          throw new Error("guestLimit");
        if (events.some((e) => e.id === event.id))
          return evaluate(word, event.mode, event.answer, event.typing_mode);
        const counts = guestDaily(events, new Date());
        const seen = events.some((e) => e.word_id === word.id);
        if (
          (seen && counts.reviews - counts.new_words >= 100) ||
          (!seen &&
            counts.new_words >=
              (guestPreferences?.daily_goal ??
                preferences?.daily_goal ??
                catalog?.settings.daily_goal ??
                10))
        )
          throw new Error("dailyLimit");
        const updated = [...events, event];
        localStorage.setItem(
          GUEST_KEY,
          JSON.stringify({ version: 1, events: updated }),
        );
        setEvents(updated);
        return evaluate(word, event.mode, event.answer, event.typing_mode);
      }
      const response = await fetch("/api/learn/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });
      if (!response.ok) {
        const body = z
          .object({ status: z.string().optional() })
          .safeParse(await response.json());
        throw new Error(
          body.success && body.data.status === "daily_limit"
            ? "dailyLimit"
            : "saveError",
        );
      }
      const data = responseSchema.parse(await response.json());
      const savedState = data.state;
      if (savedState)
        setCatalog((current) => {
          if (!current) return current;
          const day = data.day ?? current.day;
          const base =
            current.day === day
              ? current.daily
              : { new_words: 0, reviews: 0, correct: 0 };
          return {
            ...current,
            day,
            active_days:
              data.status === "saved"
                ? [...new Set([...current.active_days, day])]
                : current.active_days,
            states: [
              ...current.states.filter((s) => s.word_id !== word.id),
              savedState,
            ],
            daily: {
              new_words:
                base.new_words +
                (data.status === "saved" &&
                !current.states.some((s) => s.word_id === word.id)
                  ? 1
                  : 0),
              reviews: base.reviews + (data.status === "saved" ? 1 : 0),
              correct:
                base.correct +
                (data.status === "saved" && data.result.correct ? 1 : 0),
            },
          };
        });
      return data.result;
    } finally {
      pending.current = false;
    }
  }
  async function merge(): Promise<boolean> {
    if (!catalog?.user) return false;
    let remaining = readGuest(localStorage.getItem(GUEST_KEY));
    let complete = true;
    while (remaining.length) {
      const response = await fetch("/api/learn/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: remaining.slice(0, 100) }),
      });
      if (!response.ok) throw new Error("mergeError");
      const data = z
        .object({ accepted: z.array(z.uuid()), deferred: z.boolean() })
        .parse(await response.json());
      const accepted = new Set(data.accepted);
      remaining = remaining.filter((e) => !accepted.has(e.id));
      localStorage.setItem(
        GUEST_KEY,
        JSON.stringify({ version: 1, events: remaining }),
      );
      setEvents(remaining);
      if (data.deferred) {
        complete = false;
        break;
      }
    }
    const articleComplete = await mergeArticleHistory();
    await refresh();
    return complete && articleComplete;
  }
  return (
    <Context.Provider
      value={{
        now,
        catalog:
          catalog && !catalog.user && (preferences || guestPreferences)
            ? {
                ...catalog,
                settings: {
                  ...catalog.settings,
                  ...guestPreferences,
                  daily_goal:
                    guestPreferences?.daily_goal ??
                    preferences?.daily_goal ??
                    catalog.settings.daily_goal,
                },
              }
            : catalog,
        status,
        events,
        articlePending,
        stale,
        states,
        daily,
        refresh,
        save,
        merge,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useLearning() {
  const context = useContext(Context);
  if (!context) throw new Error("LearningProvider required");
  return context;
}

export function useOptionalLearning() {
  return useContext(Context);
}
