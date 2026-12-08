"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthFrame } from "@/components/learning/auth-frame";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Parol kamida 8 ta belgidan iborat bo‘lishi kerak.");
      return;
    }
    if (password !== confirm) {
      setError("Parollar bir xil emas.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: "updatePassword", password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        redirectTo?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Havola muddati tugagan. Qaytadan «Parolni unutdingizmi?» orqali so‘rov yuboring."
            : "Parolni yangilab bo‘lmadi. Qayta urinib ko‘ring.",
        );
        return;
      }
      setDone(true);
      setTimeout(() => {
        window.location.assign(data.redirectTo || "/");
      }, 900);
    } catch {
      setError("Tarmoq xatoligi yuz berdi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame mode="login">
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-[#141328] dark:text-[#F5F4FF]">
          Yangi parol o‘rnatish
        </h1>
        <p className="text-sm text-[#565472] dark:text-[#A5A3C6]">
          Hisobingiz uchun kamida 8 ta belgidan iborat yangi parol kiriting.
        </p>

        {done ? (
          <div className="rounded-2xl bg-emerald-500/15 p-4 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            ✅ Parol yangilandi! Asosiy sahifaga yo‘naltirilmoqdasiz…
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-3.5">
            <label className="grid gap-1.5 text-xs font-bold text-[#141328] dark:text-[#F5F4FF]">
              Yangi parol
              <input
                type="password"
                minLength={8}
                maxLength={128}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                className="min-h-11 rounded-xl border border-[#D8D6CE] bg-white px-3.5 text-sm text-[#141328] dark:border-white/15 dark:bg-[#14132B] dark:text-white"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-[#141328] dark:text-[#F5F4FF]">
              Parolni tasdiqlang
              <input
                type="password"
                minLength={8}
                maxLength={128}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                disabled={busy}
                className="min-h-11 rounded-xl border border-[#D8D6CE] bg-white px-3.5 text-sm text-[#141328] dark:border-white/15 dark:bg-[#14132B] dark:text-white"
              />
            </label>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-xs font-semibold text-rose-600 dark:text-rose-300">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="min-h-11 rounded-xl bg-[#4338CA] px-4 text-sm font-bold text-white hover:bg-[#3730A3] disabled:opacity-50"
            >
              {busy ? "Saqlanmoqda..." : "Parolni saqlash"}
            </button>
          </form>
        )}

        <Link href="/login" className="inline-block text-xs font-bold text-[#4338CA] hover:underline">
          ← Kirish oynasiga qaytish
        </Link>
      </div>
    </AuthFrame>
  );
}
