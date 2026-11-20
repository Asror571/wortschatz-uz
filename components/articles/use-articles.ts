"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  articleCatalogSchema,
  articleAnswerSchema,
  type ArticleEvent,
  type ArticleGame,
} from "@/lib/articles/schema";
import {
  ARTICLE_GUEST_KEY,
  readArticleHistory,
  notifyArticleHistory,
} from "@/lib/articles/guest";
import {
  articleDaily,
  articleGuestStates,
  gradeArticle,
} from "@/lib/articles/core";
import { review, tashkentDay, type SrsState } from "@/lib/srs";
import type { Word } from "@/lib/learning/schema";
import { useLearning } from "@/components/learning/provider";
export function useArticles() {
  const { now } = useLearning();
  const [data, setData] = useState<ReturnType<
    typeof articleCatalogSchema.parse
  > | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [events, setEvents] = useState<ArticleEvent[]>([]);
  const lock = useRef(false);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/articles/catalog", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("catalog");
      setData(articleCatalogSchema.parse(await response.json()));
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);
  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        setEvents(readArticleHistory(localStorage.getItem(ARTICLE_GUEST_KEY)));
      } catch {
        /* Saving reports restricted storage. */
      }
      return refresh();
    });
  }, [refresh]);
  const day = data?.day;
  useEffect(() => {
    if (day && day !== tashkentDay(new Date(now)))
      void Promise.resolve().then(refresh);
  }, [now, day, refresh]);
  const states = useMemo<Record<string, SrsState>>(
    () =>
      data?.user_id
        ? Object.fromEntries(data.states.map((s) => [s.word_id, s]))
        : articleGuestStates(events, data?.words ?? []),
    [data, events],
  );
  const daily = data?.user_id
    ? data.daily
    : articleDaily(events, new Date(now));
  async function save(word: Word, event: ArticleEvent, game: ArticleGame) {
    if (lock.current) throw new Error("busy");
    lock.current = true;
    try {
      if (!data?.user_id) {
        if (
          word.lektion !== 1 ||
          !word.article ||
          word.pl_only ||
          events.length >= 2000
        )
          throw new Error("guest");
        const isNew = !states[word.id];
        if (
          (isNew && daily.new_words >= (data?.goal ?? 10)) ||
          (!isNew && daily.reviews - daily.new_words >= 100)
        )
          return { status: "daily_limit" as const };
        const updated = events.some((e) => e.id === event.id)
          ? events
          : [...events, event];
        localStorage.setItem(
          ARTICLE_GUEST_KEY,
          JSON.stringify({ version: 1, events: updated }),
        );
        setEvents(updated);
        notifyArticleHistory();
        return {
          status: "saved" as const,
          correct: gradeArticle(word.article, event.answer),
          state: review(
            states[word.id] ?? null,
            gradeArticle(word.article, event.answer),
            new Date(event.created_at),
          ),
        };
      }
      const response = await fetch("/api/articles/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: game.id, event }),
      });
      if (!response.ok) throw new Error("save");
      const result = articleAnswerSchema.parse(await response.json());
      const savedState = result.state;
      if (savedState && result.status === "saved")
        setData((current) =>
          current
            ? {
                ...current,
                states: [
                  ...current.states.filter((s) => s.word_id !== word.id),
                  savedState,
                ],
                daily: {
                  new_words:
                    current.daily.new_words +
                    (current.states.some((s) => s.word_id === word.id) ? 0 : 1),
                  reviews: current.daily.reviews + 1,
                  correct: current.daily.correct + (result.correct ? 1 : 0),
                },
              }
            : current,
        );
      return result;
    } finally {
      lock.current = false;
    }
  }
  return { data, status, refresh, states, daily, save, now };
}
