import { useCallback, useEffect, useRef, useState } from "react";
import { speakResponse, type SpeakInput, type SpeakResponse } from "./schema";
import type { SpeakAudio, AudioStatus } from "./media";
export type SpeakApi = (body: SpeakInput) => Promise<SpeakResponse>;
export class SpeakError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}
export async function callSpeak(
  base: string,
  body: SpeakInput,
  token?: string,
) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(base + "/api/speak", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok)
      throw new SpeakError(
        response.status === 401
          ? "login"
          : response.status === 429
            ? "rateLimit"
            : response.status === 503
              ? "unavailable"
              : "network",
      );
    return speakResponse.parse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}
export function useSpeak(api: SpeakApi, audio: SpeakAudio, scope: string) {
  const [data, setData] = useState<SpeakResponse | null>(null),
    [error, setError] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [transport, setTransport] = useState<AudioStatus>("connecting"),
    [muted, setMuted] = useState(false),
    [retry, setRetry] = useState(0),
    [now, setNow] = useState(Date.now);
  const live = useRef(false);
  const lock = useRef(false),
    generation = useRef(0);
  const request = useCallback(
    async (body: SpeakInput) => {
      const next = await api(body);
      setData(next);
      return next;
    },
    [api],
  );
  const fail = useCallback(
    (cause: unknown) =>
      setError(cause instanceof SpeakError ? cause.code : "network"),
    [],
  );
  useEffect(() => {
    let active = true;
    const lifecycle = generation;
    const activeCall = live;
    void api({ action: "state" })
      .then((next) => {
        if (active) setData(next);
      })
      .catch((cause) => {
        if (active) fail(cause);
      });
    return () => {
      active = false;
      lifecycle.current++;
      void audio.close();
      if (activeCall.current) void api({ action: "leave" }).catch(() => {});
    };
  }, [api, audio, scope, fail]);
  const state = data?.status.state,
    session = data?.status.state === "matched" ? data.status.session_id : null;
  useEffect(() => {
    live.current = state === "waiting" || state === "matched";
  }, [state]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (state !== "waiting" && state !== "matched") return;
    let active = true,
      running = false;
    const timer = setInterval(
      () => {
        if (running) return;
        running = true;
        void api({ action: "heartbeat" })
          .then((next) => {
            if (active) {
              setData(next);
              setError(null);
            }
          })
          .catch((cause) => {
            if (active) fail(cause);
          })
          .finally(() => {
            running = false;
          });
      },
      state === "waiting" ? 3000 : 10000,
    );
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [api, state, fail]);
  useEffect(() => {
    if (!session) return;
    let active = true;
    void api({ action: "token" })
      .then(async (next) => {
        if (!active) return;
        setData(next);
        setMuted(false);
        setTransport("connecting");
        if (next.status.state !== "matched" || !next.url || !next.token)
          throw new SpeakError("ended");
        await audio.connect(next.url, next.token, (status) => {
          if (active) setTransport(status);
        });
        if (!active) await audio.close();
      })
      .catch((cause) => {
        if (active) {
          setTransport("lost");
          fail(cause);
        }
      });
    return () => {
      active = false;
      void audio.close();
    };
  }, [api, audio, session, retry, fail]);
  const ends = data?.status.state === "matched" ? data.status.ends_at : null;
  useEffect(() => {
    if (!ends) return;
    const timer = setTimeout(
      () => {
        void audio.close();
        void request({ action: "leave" }).catch(fail);
      },
      Math.max(0, Date.parse(ends) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [ends, audio, request, fail]);
  // Leaving the screen stops capture immediately. A crashed/disconnected client loses its lease.
  const act = useCallback(
    async (body: SpeakInput) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      setError(null);
      const current = ++generation.current;
      try {
        if (body.action === "join") {
          try {
            await audio.preflight();
          } catch {
            throw new SpeakError("permission");
          }
        }
        if (current !== generation.current) return;
        if (["leave", "report", "block"].includes(body.action))
          await audio.close();
        const next = await api(body);
        if (current === generation.current) {
          setData(next);
          return true;
        }
        return false;
      } catch (cause) {
        if (current === generation.current) fail(cause);
        return false;
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [api, audio, fail],
  );
  async function toggleMute() {
    try {
      await audio.mute(!muted);
      setMuted(!muted);
    } catch (cause) {
      fail(cause);
    }
  }
  async function play() {
    try {
      await audio.play();
      setTransport("connected");
    } catch (cause) {
      fail(cause);
    }
  }
  async function refresh() {
    setError(null);
    try {
      await request({ action: "state" });
    } catch (cause) {
      fail(cause);
    }
  }
  return {
    data,
    refresh,
    error,
    busy,
    transport,
    muted,
    now,
    act,
    toggleMute,
    play,
    reconnect: () => setRetry((n) => n + 1),
  };
}
