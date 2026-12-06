import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";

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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="success">
              <span className="inline-flex items-center gap-1">
                <LummeoIcon name="check" className="size-3.5" />
                Tekshirilgan kod: {code}
              </span>
            </Badge>
            <h1 className="mt-2 font-display text-2xl font-bold text-[var(--lm-ink)]">
              Lummeo tayyorgarlik hisoboti ({level} — taxminiy daraja)
            </h1>
          </div>
          <Link
            href="/tests"
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--lm-primary)] hover:underline"
          >
            Testlarga o‘tish
            <LummeoIcon name="arrowRight" className="size-4" />
          </Link>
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
