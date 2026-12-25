"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface ChannelStatusResponse {
  channel?: string;
  canPost?: boolean;
  status?: string;
  reason?: string;
  queue?: { total: number; posted: number; nextItemId: string | null };
  error?: string;
}

export function TelegramChannelPanel() {
  const [data, setData] = useState<ChannelStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [postMsg, setPostMsg] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/telegram-channel-post", {
        cache: "no-store",
      });
      setData((await res.json()) as ChannelStatusResponse);
    } catch {
      setData({ error: "network" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/admin/telegram-channel-post", {
          cache: "no-store",
        });
        const json = (await res.json()) as ChannelStatusResponse;
        if (active) setData(json);
      } catch {
        if (active) setData({ error: "network" });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const postNext = async () => {
    setPosting(true);
    setPostMsg(null);
    try {
      const res = await fetch("/api/cron/telegram-channel-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      const json = (await res.json()) as {
        skippedReason?: string;
        result?: { posted?: boolean; duplicate?: boolean; error?: string };
      };
      if (json.skippedReason === "missing_bot_token") {
        setPostMsg("Serverda TELEGRAM_BOT_TOKEN sozlanmagan.");
      } else if (json.result?.posted) {
        setPostMsg("Video @lummeoo kanaliga joylandi.");
      } else if (json.result?.error === "queue_empty") {
        setPostMsg("Navbatda yangi video qolmadi.");
      } else if (json.result?.duplicate) {
        setPostMsg("Bu video allaqachon joylangan.");
      } else {
        setPostMsg("Joylashda xatolik yuz berdi.");
      }
      await load();
    } catch {
      setPostMsg("Joylashda xatolik yuz berdi.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[var(--text)]">
          Telegram Kanalga Video Joylash
        </h2>
        {data?.channel ? (
          <span className="text-xs font-bold text-[var(--muted)]">
            {data.channel}
          </span>
        ) : null}
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Yuklanmoqda...</p>
      ) : data?.error ? (
        <p className="text-sm font-bold text-rose-500">
          Holatni tekshirib bo&apos;lmadi.
        </p>
      ) : (
        <>
          <p className="text-sm text-[var(--text)]">
            Bot huquqi:{" "}
            <span
              className={
                data?.canPost
                  ? "font-bold text-emerald-600"
                  : "font-bold text-rose-500"
              }
            >
              {data?.canPost
                ? "Post qila oladi ✅"
                : `Post qila olmaydi ❌ (${data?.reason ?? data?.status ?? "noma'lum"})`}
            </span>
          </p>
          <p className="text-sm text-[var(--muted)]">
            Navbat: {data?.queue?.posted ?? 0}/{data?.queue?.total ?? 0}{" "}
            joylandi
            {data?.queue?.nextItemId ? (
              <> · keyingisi: {data.queue.nextItemId}</>
            ) : (
              <> · navbat bo&apos;sh</>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              disabled={posting || !data?.canPost || !data?.queue?.nextItemId}
              onClick={() => void postNext()}
            >
              Hozir joyla
            </Button>
            {postMsg ? (
              <span className="text-xs font-bold text-[var(--indigo)]">
                {postMsg}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-[var(--muted)]">
            Kunlik avtomatik joylash har kuni 06:30 UTC’da (11:30 Toshkent)
            ishlaydi — navbatdagi birinchi joylanmagan video, kuniga bittadan.
          </p>
        </>
      )}
    </section>
  );
}
