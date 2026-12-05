import { Skeleton } from "@/components/lummeo/overlays";

export default function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Yuklanmoqda"
      className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-36 w-full rounded-[24px]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 rounded-[20px]" />
        <Skeleton className="h-28 rounded-[20px]" />
        <Skeleton className="h-28 rounded-[20px]" />
      </div>
    </div>
  );
}
