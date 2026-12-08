"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, LummeoButton, LummeoIcon } from "@/components/lummeo";

export function PhoneOtpAuth({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [phone, setPhone] = useState("+998");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", phone: phone.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "SMS yuborib bo‘lmadi");
        return;
      }
      setSent(true);
    } catch {
      setError("Tarmoq xatoligi yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          phone: phone.trim(),
          token: code.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Kod noto‘g‘ri");
        return;
      }
      if (onSuccess) {
        onSuccess();
      } else if (typeof window !== "undefined") {
        const dest =
          data.redirectTo && data.redirectTo.startsWith("/")
            ? data.redirectTo
            : "/auth/complete";
        window.location.assign(new URL(dest, window.location.origin).href);
      } else {
        router.push(data.redirectTo || "/auth/complete");
      }
    } catch {
      setError("Tasdiqlashda xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E5DF] bg-[#FAF9F6] p-4 dark:border-white/10 dark:bg-[#1C1A3B]">
      <p className="inline-flex items-center gap-2 text-sm font-bold text-[#141328] dark:text-[#F5F4FF]">
        <LummeoIcon name="smartphone" className="size-4 text-[#4338CA] dark:text-[#A5B4FC]" />
        <span>Telefon raqami (SMS OTP)</span>
      </p>
      {!sent ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Telefon raqami"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998901234567"
              error={error ?? undefined}
            />
          </div>
          <LummeoButton
            variant="secondary"
            loading={busy}
            onClick={() => void sendCode()}
          >
            Kod yuborish
          </LummeoButton>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <Input
            label="SMS kodni kiriting"
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            error={error ?? undefined}
          />
          <div className="flex gap-2">
            <LummeoButton
              fullWidth
              loading={busy}
              onClick={() => void verifyCode()}
            >
              Tasdiqlash
            </LummeoButton>
            <LummeoButton
              variant="ghost"
              onClick={() => {
                setSent(false);
                setCode("");
                setError(null);
              }}
            >
              Ortga
            </LummeoButton>
          </div>
        </div>
      )}
    </div>
  );
}
