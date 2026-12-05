import { Suspense } from "react";
import { SearchHub } from "@/components/search/search-hub";
import { Skeleton } from "@/components/lummeo/overlays";

export const dynamic = "force-dynamic";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-4 p-6">
          <Skeleton className="h-12 w-full rounded-[16px]" />
          <Skeleton className="h-40 w-full rounded-[20px]" />
        </div>
      }
    >
      <SearchHub />
    </Suspense>
  );
}
