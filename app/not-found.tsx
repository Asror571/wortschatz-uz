import Link from "next/link";
import { LumiMascot } from "@/components/lummeo/lumi-mascot";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--lm-bg)] px-6 py-16 text-center text-[var(--lm-ink)]">
      <LumiMascot pose="think" size={120} />
      <p className="mt-4 font-mono text-sm font-bold text-[var(--lm-primary)]">
        404
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
        Sahifa topilmadi
      </h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-[var(--lm-ink-secondary)]">
        Siz qidirgan sahifa ko‘chirilgan yoki mavjud emas. Asosiy sahifaga
        qaytib o‘rganishni davom ettiring.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center justify-center rounded-[16px] border-b-4 border-[var(--lm-primary-edge)] bg-[var(--lm-primary)] px-6 text-sm font-bold text-white hover:bg-[var(--lm-primary-hover)]"
        >
          Asosiy sahifaga qaytish
        </Link>
        <Link
          href="/search"
          className="inline-flex min-h-[48px] items-center justify-center rounded-[16px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-5 text-sm font-bold text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)]"
        >
          Lug‘atdan qidirish
        </Link>
      </div>
    </div>
  );
}
