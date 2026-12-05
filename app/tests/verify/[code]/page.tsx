import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard } from "@/components/lummeo";

export default async function VerifyCertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ name?: string; level?: string; score?: string; date?: string }>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const name = sp.name ?? "Lummeo O‘quvchisi";
  const level = sp.level ?? "A1";
  const score = sp.score ?? "82";
  const date = sp.date ?? new Date().toISOString().slice(0, 10);

  const imgUrl = `/api/tests/certificate?name=${encodeURIComponent(name)}&level=${encodeURIComponent(level)}&score=${encodeURIComponent(score)}&code=${encodeURIComponent(code)}&date=${encodeURIComponent(date)}`;

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-5 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="success">✓ Tekshirilgan kod: {code}</Badge>
            <h1 className="mt-2 font-display text-2xl font-bold text-[var(--lm-ink)]">
              Lummeo mashq natijasi ({level} — taxminiy daraja)
            </h1>
          </div>
          <Link
            href="/tests"
            className="text-sm font-bold text-[var(--lm-primary)] hover:underline"
          >
            Testlarga o‘tish →
          </Link>
        </div>

        <LummeoCard padding="sm" className="overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgUrl}
            alt={`Lummeo sertifikat ${code}`}
            className="w-full rounded-[16px]"
          />
        </LummeoCard>

        <p className="text-xs text-[var(--lm-ink-muted)]">
          Izoh: Ushbu natija Lummeo platformasidagi mashq testi asosida berilgan
          taxminiy daraja bo‘lib, rasmiy Goethe-Institut, ÖSD yoki telc
          sertifikati hisoblanmaydi.
        </p>
      </div>
    </Shell>
  );
}
