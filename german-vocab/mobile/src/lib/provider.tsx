import { nativeTrack } from "./monitoring";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useAuth } from "./auth-provider";
import { nativeAuth } from "./auth-client";
import { mobileEnv } from "./env";
import { sendSync } from "./sync-client";
import { selectPending, type MobileProfile } from "../shared/mobile/schema";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto";
import { catalog, wordById } from "./catalog";
import {
  emptyLocal,
  localSchema,
  derive,
  deriveData,
  accountKey,
  importGuest,
  plan,
  modeFor,
  eventResult,
  type LocalData,
  type NativeSession,
  type NativeEvent,
} from "./core";
import { buildQueue } from "../shared/srs";
import { spacedRepair } from "../shared/learning/session";
import type { Word } from "../shared/learning/schema";
const KEY = "wortschatz.native.pilot.v1";
type NativeContext = {
  data: LocalData;
  now: number;
  ready: boolean;
  error: boolean;
  busy: boolean;
  states: ReturnType<typeof derive>;
  reload: () => Promise<void>;
  star: (id: string) => Promise<void>;
  goal: (value: 5 | 10 | 20) => Promise<void>;
  start: (
    pool: Word[],
    title: string,
    kind?: "study" | "article",
    practice?: boolean,
    mode?: "auto" | "typing" | "flashcard",
  ) => Promise<void>;
  submit: (answer: string, assisted?: boolean) => Promise<void>;
  next: () => Promise<void>;
  repair: () => Promise<void>;
  sync: () => Promise<void>;
  syncing: boolean;
  syncStatus: "idle" | "done" | "error" | "held";
  importLocal: () => Promise<void>;
  saveProfile: (profile: MobileProfile) => Promise<void>;
};
const Context = createContext<NativeContext | null>(null);
export function NativeProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth(),
    userId = auth.session?.user.id;
  const [loadedScope, setLoadedScope] = useState<string | null>(null);
  const storageKey = accountKey(userId),
    scope = useRef(storageKey);
  const [syncing, setSyncing] = useState(false),
    [syncStatus, setSyncStatus] = useState<"idle" | "done" | "error" | "held">(
      "idle",
    );
  const syncingRef = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 30000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") tick();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  const [data, setData] = useState<LocalData>(emptyLocal),
    [ready, setReady] = useState(false),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false);
  const current = useRef(data),
    writing = useRef(false),
    startedAt = useRef(0);
  const target = data.draft?.queue[0],
    stage = data.draft?.stage;
  useEffect(() => {
    if (stage === "exercise") startedAt.current = Date.now();
  }, [target, stage]);
  const reload = useCallback(async () => {
    try {
      setReady(false);
      scope.current = storageKey;
      const raw = await AsyncStorage.getItem(storageKey);
      const next = raw ? localSchema.parse(JSON.parse(raw)) : emptyLocal;
      if (scope.current !== storageKey) return;
      if (next.cloud && next.cloud.user_id !== userId)
        throw new Error("Account scope mismatch");
      current.current = next;
      setData(next);
      setError(false);
      setLoadedScope(storageKey);
      setReady(true);
    } catch {
      if (scope.current !== storageKey) return;
      setError(true);
      setReady(false);
    }
  }, [storageKey, userId]);
  useEffect(() => {
    void Promise.resolve().then(reload);
  }, [reload]);
  async function write(update: (state: LocalData) => LocalData) {
    if (writing.current || scope.current !== storageKey || !ready)
      throw new Error("busy");
    writing.current = true;
    setBusy(true);
    try {
      const next = localSchema.parse(update(current.current));
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      if (scope.current !== storageKey) return;
      current.current = next;
      setData(next);
      setError(false);
    } catch (cause) {
      setError(true);
      throw cause;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function start(
    pool: Word[],
    title: string,
    kind: "study" | "article" = "study",
    forcePractice = false,
    requestedMode: "auto" | "typing" | "flashcard" = "auto",
  ) {
    const queue =
      kind === "article"
        ? buildQueue(
            pool,
            deriveData(current.current, catalog.words, "article"),
            new Date(),
            5,
          ).slice(0, 5)
        : plan(pool, current.current, new Date());
    const practice =
      forcePractice || !queue.length || current.current.events.length >= 4995;
    const chosen = practice ? pool.slice(0, 5) : queue;
    if (!chosen.length) return;
    const states = deriveData(current.current, catalog.words, kind);
    const preview = chosen.filter((w) => !states[w.id]).map((w) => w.id);
    nativeTrack("study_start");
    const draft: NativeSession = {
      id: randomUUID(),
      title,
      queue: chosen.map((w) => w.id),
      preview,
      stage: preview.length ? "preview" : "exercise",
      kind,
      practice,
      results: {},
      retries: {},
      feedback: null,
      mode:
        requestedMode !== "auto"
          ? requestedMode
          : kind === "study" && chosen.every((w) => states[w.id])
            ? "typing"
            : "auto",
      initial: chosen.length,
    };
    await write((s) => ({ ...s, draft }));
  }
  async function submit(answer: string, assisted = false) {
    nativeTrack("answer_submitted");
    await write((s) => {
      const d = s.draft,
        word = d && wordById.get(d.queue[0]);
      if (!d || !word || d.stage !== "exercise") return s;
      const mode = modeFor(d);
      const event: NativeEvent = {
        id: randomUUID(),
        session_id: d.id,
        kind: d.kind,
        word_id: word.id,
        mode,
        answer,
        response_ms: Math.min(
          120000,
          Math.max(0, Date.now() - startedAt.current),
        ),
        typing_mode: "lenient",
        created_at: new Date().toISOString(),
        scheduler_version: "sm2-v1",
        assisted,
      };
      const result = eventResult(word, event);
      const already = s.events.some(
        (e) =>
          e.session_id === d.id && e.word_id === word.id && e.kind === d.kind,
      );
      return {
        ...s,
        events: d.practice || already ? s.events : [...s.events, event],
        draft: {
          ...d,
          stage: "feedback",
          feedback: result,
          results: Object.hasOwn(d.results, word.id)
            ? d.results
            : { ...d.results, [word.id]: result.correct },
        },
      };
    });
  }
  async function next() {
    await write((s) => {
      const d = s.draft;
      if (!d) return s;
      if (d.stage === "preview") {
        const preview = d.preview.slice(1);
        return {
          ...s,
          draft: {
            ...d,
            preview,
            stage: preview.length ? "preview" : "exercise",
          },
        };
      }
      if (d.stage !== "feedback") return s;
      let queue = d.queue.slice(1);
      const id = d.queue[0],
        retries = { ...d.retries };
      if (d.feedback && !d.feedback.correct && (retries[id] ?? 0) < 2) {
        retries[id] = (retries[id] ?? 0) + 1;
        queue = spacedRepair(queue, id);
      }
      return {
        ...s,
        draft: {
          ...d,
          queue,
          retries,
          feedback: null,
          stage: queue.length ? "exercise" : "done",
        },
      };
    });
  }
  async function repair() {
    await write((s) => {
      const d = s.draft;
      if (!d) return s;
      const queue = Object.entries(d.results)
        .filter(([, v]) => !v)
        .map(([id]) => id);
      if (!queue.length) return s;
      return {
        ...s,
        draft: {
          ...d,
          id: randomUUID(),
          queue,
          preview: [],
          stage: "exercise",
          practice: true,
          results: {},
          retries: {},
          mode: "typing",
          feedback: null,
          initial: queue.length,
        },
      };
    });
  }
  async function sync() {
    if (
      !userId ||
      !nativeAuth ||
      !mobileEnv ||
      syncingRef.current ||
      !ready ||
      scope.current !== storageKey
    )
      return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const { data: credentials, error } = await nativeAuth.auth.getSession();
      if (error || credentials.session?.user.id !== userId)
        throw new Error("auth");
      const snapshot = current.current,
        starBatch = Object.entries(current.current.star_pending ?? {})
          .slice(0, 50)
          .map(([word_id, saved]) => ({ word_id, saved })),
        batch = selectPending(snapshot.events, snapshot.synced_ids ?? []);
      const result = await sendSync(
        mobileEnv.api,
        credentials.session.access_token,
        {
          events: batch,
          stars: starBatch,
          ...(snapshot.profile_dirty && snapshot.profile
            ? { profile: snapshot.profile }
            : {}),
          ...(snapshot.goal_dirty ? { daily_goal: snapshot.goal } : {}),
        },
      );
      if (result.cloud.user_id !== userId || scope.current !== storageKey)
        return;
      await write((s) => {
        const pending = { ...s.star_pending };
        for (const id of result.accepted_stars)
          if (pending[id] === snapshot.star_pending?.[id]) delete pending[id];
        const stars = new Set(result.cloud.saved_ids);
        for (const [id, saved] of Object.entries(pending)) {
          if (saved) stars.add(id);
          else stars.delete(id);
        }
        return {
          ...s,
          star_pending: pending,
          stars: [...stars],
          events: s.events.filter((e) => !result.accepted.includes(e.id)),
          synced_ids: [
            ...new Set([...(s.synced_ids ?? []), ...result.accepted]),
          ].slice(-5000),
          cloud: result.cloud,
          profile: s.profile_dirty
            ? s.profile
            : (result.cloud.profile ?? s.profile),
          profile_dirty:
            JSON.stringify(s.profile) === JSON.stringify(snapshot.profile)
              ? false
              : s.profile_dirty,
          goal_dirty: s.goal === snapshot.goal ? false : s.goal_dirty,
          goal:
            s.goal_dirty && s.goal !== snapshot.goal
              ? s.goal
              : result.cloud.daily_goal,
        };
      });
      setSyncStatus(
        result.held.length ||
          result.deferred ||
          selectPending(
            current.current.events,
            current.current.synced_ids ?? [],
          ).length ||
          Object.keys(current.current.star_pending ?? {}).length
          ? "held"
          : "done",
      );
    } catch {
      setSyncStatus("error");
    } finally {
      syncingRef.current = false;
      setSyncing(false);
      if (scope.current !== storageKey)
        void Promise.resolve().then(() => syncRef.current());
    }
  }
  const syncRef = useRef(sync);
  useEffect(() => {
    syncRef.current = sync;
  });
  useEffect(() => {
    if (ready && auth.ready && userId)
      void Promise.resolve().then(() => syncRef.current());
  }, [ready, auth.ready, userId]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void syncRef.current();
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (data.draft?.stage === "done")
      void Promise.resolve().then(() => syncRef.current());
  }, [data.draft?.stage]);
  async function importLocal() {
    if (!userId) return;
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return;
    const guest = localSchema.parse(JSON.parse(raw));
    await write((s) => importGuest(s, guest));
    await syncRef.current();
  }
  return (
    <Context.Provider
      value={{
        data,
        now,
        ready: ready && auth.ready && loadedScope === storageKey,
        error,
        busy,
        reload,
        states: deriveData(data, catalog.words),
        star: (id) =>
          write((s) => ({
            ...s,
            star_pending: { ...s.star_pending, [id]: !s.stars.includes(id) },
            stars: s.stars.includes(id)
              ? s.stars.filter((x) => x !== id)
              : [...s.stars, id],
          })),
        goal: (value) =>
          write((s) => ({ ...s, goal: value, goal_dirty: true })),
        start,
        submit,
        next,
        repair,
        sync,
        syncing,
        syncStatus,
        importLocal,
        saveProfile: (profile) =>
          write((s) => ({ ...s, profile, profile_dirty: true })),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useNative() {
  const value = useContext(Context);
  if (!value) throw new Error("NativeProvider required");
  return value;
}
