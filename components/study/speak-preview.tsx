"use client";
import { track } from "@/lib/observability/client";
import { AiWaitlist } from "./ai-waitlist";
import Link from "next/link";
import { useCallback, useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Button } from "@/components/ui/button";
import { Card, Badge, Skeleton } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/design/icon";
import { levels, secondsLeft } from "@/lib/speak/schema";
import { callSpeak, useSpeak } from "@/lib/speak/controller";
import { createAudio } from "@/lib/speak/audio-lazy";
export function SpeakPreview() {
  const { catalog } = useLearning();
  return <SpeakBody key={catalog?.user?.id ?? "guest"} />;
}
function SpeakBody() {
  const t = useTranslations("Speak"),
    { catalog } = useLearning();
  const [audio] = useState(createAudio),
    [level, setLevel] = useState<(typeof levels)[number]>("A1"),
    [adult, setAdult] = useState(false),
    [open, setOpen] = useState(false),
    [rated, setRated] = useState(false);
  const api = useCallback(
    (body: Parameters<typeof callSpeak>[1]) => callSpeak("", body),
    [],
  );
  const call = useSpeak(api, audio, catalog?.user?.id ?? "guest");
  const status = call.data?.status;
  const active = status?.state === "matched",
    waiting = status?.state === "waiting";
  const tracked = useRef<string | null>(null);
  const sessionId = active ? status.session_id : null;
  useEffect(() => {
    if (
      sessionId &&
      call.transport === "connected" &&
      tracked.current !== sessionId
    ) {
      tracked.current = sessionId;
      track("speak_connected");
    }
  }, [sessionId, call.transport]);
  const elapsed = waiting
    ? Math.max(0, Math.floor((call.now - Date.parse(status.queued_at)) / 1000))
    : 0;
  const prompts =
    catalog?.words
      .filter((w) => w.lektion === 1 && w.lemma.endsWith("?"))
      .slice(0, 3) ?? [];
  return (
    <Shell>
      <header className="mb-6">
        <p className="eyebrow">{t("title")}</p>
        <h1 className="mt-2 text-3xl font-bold">{t("human")}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--ds-muted)]">
          {t("intro")}
        </p>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
        <Card className="p-5 sm:p-7">
          {!call.data && !call.error ? <Skeleton className="h-32" /> : null}
          {call.error ? (
            <p
              role="alert"
              className="mb-5 rounded-2xl border border-[var(--ds-red)] p-4 text-sm leading-6 text-[var(--ds-red)]"
            >
              {t(
                ["login", "unavailable", "permission", "rateLimit"].includes(
                  call.error,
                )
                  ? call.error
                  : "network",
              )}
            </p>
          ) : null}
          {!call.data && call.error && call.error !== "login" ? (
            <Button
              className="mb-5 w-full"
              variant="outline"
              onClick={() => void call.refresh()}
            >
              {t("retry")}
            </Button>
          ) : null}
          {call.error === "login" ? (
            <>
              <p className="mb-4 text-[var(--ds-muted)]">{t("loginDetail")}</p>
              <Link href="/login" className="primary-link w-full">
                {t("login")}
              </Link>
            </>
          ) : active ? (
            <>
              <Badge tone="success">{t("matched")}</Badge>
              <h2 className="mt-4 text-xl font-bold">
                {t("peer", { level: status.level })}
              </h2>
              <p role="timer" className="mt-3 text-2xl font-bold tabular-nums">
                {t("remaining", {
                  seconds: secondsLeft(status.ends_at, call.now),
                })}
              </p>
              <p role="status" className="mt-3 text-sm text-[var(--ds-muted)]">
                {t(call.transport)}
              </p>
              {call.transport === "lost" ? (
                <Button className="mt-3 w-full" onClick={call.reconnect}>
                  {t("retry")}
                </Button>
              ) : null}
              {call.transport === "playback" ? (
                <Button
                  className="mt-3 w-full"
                  onClick={() => void call.play()}
                >
                  {t("play")}
                </Button>
              ) : null}
              <div className="mt-6 rounded-2xl bg-[var(--ds-pale)] p-5">
                <h3 className="font-bold">{t("topic")}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
                  {t("promptsHint")}
                </p>
                {prompts.map((w) => (
                  <p key={w.id} lang="de" className="mt-3 font-semibold">
                    {w.lemma}
                  </p>
                ))}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button
                  variant="outline"
                  disabled={
                    call.transport === "connecting" || call.transport === "lost"
                  }
                  onClick={() => void call.toggleMute()}
                >
                  {t(call.muted ? "unmute" : "mute")}
                </Button>
                <Button
                  onClick={() => void call.act({ action: "leave" })}
                  disabled={call.busy}
                >
                  {t("end")}
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button variant="ghost" onClick={() => setOpen(true)}>
                  {t("report")}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    void call.act({
                      action: "block",
                      session_id: status.session_id,
                    })
                  }
                  disabled={call.busy}
                >
                  {t("block")}
                </Button>
              </div>
            </>
          ) : waiting ? (
            <>
              <span className="path-icon mb-5">
                <Icon name="chat" />
              </span>
              <h2 className="text-xl font-bold">{t("waiting")}</h2>
              <p role="timer" className="mt-3 text-[var(--ds-muted)]">
                {t("waitingTime", { seconds: elapsed })}
              </p>
              {elapsed >= 45 ? (
                <p className="mt-4 text-sm leading-6 text-[var(--ds-muted)]">
                  {t("quiet")}
                </p>
              ) : null}
              <Button
                className="mt-6 w-full"
                variant="outline"
                onClick={() => void call.act({ action: "leave" })}
                disabled={call.busy}
              >
                {t("cancel")}
              </Button>
            </>
          ) : call.data ? (
            <>
              {status?.state === "ended" ? (
                <>
                  <h2 className="text-xl font-bold">{t("ended")}</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--ds-muted)]">
                    {t("endedDetail")}
                  </p>
                  {status.session_id ? (
                    <div className="my-4">
                      <p className="text-sm font-semibold">
                        {t(rated ? "rated" : "rate")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <Button
                            key={rating}
                            variant="outline"
                            disabled={call.busy || rated}
                            aria-label={`${t("rate")}: ${rating}/5`}
                            onClick={() => {
                              void call
                                .act({
                                  action: "feedback",
                                  session_id: status.session_id!,
                                  rating,
                                })
                                .then((ok) => {
                                  if (ok) setRated(true);
                                });
                            }}
                          >
                            {rating}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  <span className="path-icon mb-4">
                    <Icon name="chat" />
                  </span>
                  <h2 className="text-xl font-bold">{t("human")}</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--ds-muted)]">
                    {t("humanDetail")}
                  </p>
                </>
              )}
              <label
                className="mt-5 block text-sm font-semibold"
                htmlFor="speak-level"
              >
                {t("level")}
              </label>
              <select
                id="speak-level"
                className="ds-input mt-2 w-full"
                value={level}
                onChange={(e) =>
                  setLevel(levels.find((l) => l === e.target.value) ?? "A1")
                }
              >
                {levels.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <label className="mt-4 flex min-h-12 items-start gap-3 py-2 text-sm leading-6">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0"
                  checked={adult}
                  onChange={(e) => setAdult(e.target.checked)}
                />
                {t("adult")}
              </label>
              <p className="mt-3 text-xs leading-6 text-[var(--ds-muted)]">
                {t("permissionHint")}
              </p>
              <Button
                className="mt-5 w-full"
                loading={call.busy}
                disabled={!adult || !call.data.enabled || call.busy}
                onClick={() => {
                  setRated(false);
                  void call.act({ action: "join", level, adult: true });
                }}
              >
                {t(status?.state === "ended" ? "again" : "start")}
              </Button>
              {!call.data.enabled ? (
                <p className="mt-3 text-sm leading-6 text-[var(--ds-muted)]">
                  {t("unavailable")}
                </p>
              ) : null}
            </>
          ) : null}
          <p className="mt-5 border-t border-border pt-4 text-xs leading-6 text-[var(--ds-muted)]">
            {t("privacy")}
          </p>
        </Card>
        <section id="ai">
          <AiWaitlist />
        </section>
      </div>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={t("reportTitle")}
        description={t("reportDetail")}
        closeLabel={t("close")}
      >
        {active ? (
          <div className="grid gap-3">
            {(["abuse", "unsafe", "other"] as const).map((reason) => (
              <Button
                key={reason}
                variant="outline"
                disabled={call.busy}
                onClick={() =>
                  void call
                    .act({
                      action: "report",
                      session_id: status.session_id,
                      reason,
                    })
                    .then((ok) => {
                      if (ok) setOpen(false);
                    })
                }
              >
                {t(reason)}
              </Button>
            ))}
          </div>
        ) : null}
      </Modal>
    </Shell>
  );
}
