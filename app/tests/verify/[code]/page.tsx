import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { LummeoCard, LummeoIcon } from "@/components/lummeo";
import { BrandMark } from "@/components/design/brand";

export default async function VerifyCertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    name?: string;
    level?: string;
    score?: string;
    date?: string;
    h?: string;
    l?: string;
    w?: string;
    s?: string;
  }>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const name = sp.name ?? "Lummeo O‘quvchisi";
  const level = sp.level ?? "A1";
  const score = sp.score ?? "82";
  const date = sp.date ?? new Date().toISOString().slice(0, 10);

  const qs = new URLSearchParams({
    name,
    level,
    score,
    code,
    date,
  });
  if (sp.h) qs.set("h", sp.h);
  if (sp.l) qs.set("l", sp.l);
  if (sp.w) qs.set("w", sp.w);
  if (sp.s) qs.set("s", sp.s);

  const imgUrl = `/api/tests/certificate?${qs.toString()}`;

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-5 pb-28">
        <div className="rounded-3xl border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-md sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <BrandMark className="size-6 shrink-0" />
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[11px] font-extrabold text-[#171449]">
                  <LummeoIcon name="check" className="size-3.5" />
                  Tekshirilgan kod: {code}
                </span>
              </div>
              <h1 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                Lummeo tayyorgarlik hisoboti ({level} — taxminiy daraja)
              </h1>
            </div>
            <Link
              href="/mock"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-extrabold text-white hover:bg-white/20 transition-colors"
            >
              <LummeoIcon name="arrowLeft" className="size-3.5" />
              MOCK bo‘limiga o‘tish
            </Link>
          </div>
        </div>

        <LummeoCard padding="sm" className="overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgUrl}
            alt={`Lummeo tayyorgarlik hisoboti ${code}`}
            className="w-full rounded-[16px]"
          />
        </LummeoCard>

        <p className="text-xs text-[var(--lm-ink-muted)]">
          Izoh: Ushbu hisobot Lummeo platformasidagi mashq testi asosida berilgan
          taxminiy daraja bo‘lib, rasmiy Goethe-Institut, ÖSD yoki telc
          imtihoni sertifikati hisoblanmaydi.
        </p>
      </div>
    </Shell>
  );
}
