"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, LummeoButton } from "@/components/lummeo";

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
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Kod noto‘g‘ri");
        return;
      }
      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/auth/complete");
      }
    } catch {
      setError("Tasdiqlashda xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-[20px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4">
      <p className="text-sm font-bold text-[var(--lm-ink)]">
        📱 Telefon raqami (SMS OTP) orqali kirish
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
