import { Suspense } from "react";
import { CefrTestRunner } from "@/components/tests/cefr-runner";

export default async function CefrTestSetPage({
  params,
}: {
  params: Promise<{ setSlug: string }>;
}) {
  const { setSlug } = await params;
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-sm">Yuklanmoqda...</div>}
    >
      <CefrTestRunner setSlug={setSlug} />
    </Suspense>
  );
}
