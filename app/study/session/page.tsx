import { modes } from "@/lib/learning/schema";
import { Study } from "@/components/learning/study";
import { readSelection, sessionHref, safeReturn } from "@/lib/navigation/core";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const p = await searchParams;
  const selection = readSelection(p);
  const mode = modes.find((value) => value === p.mode);
  const params = Object.fromEntries(
    Object.entries(p).filter(
      ([key, value]) => key !== "resume" && key !== "start" && !!value,
    ),
  ) as Record<string, string>;
  const href = sessionHref(selection, params);
  return (
    <Study
      key={JSON.stringify(p)}
      wordId={p.word}
      category={
        selection.categoryIds.length === 1 ? selection.categoryIds[0] : null
      }
      categoryIds={selection.categoryIds}
      article={selection.article}
      personal={selection.personal}
      reviewOnly={selection.reviewOnly}
      introductory={p.intro === "1" && p.practice !== "1"}
      practiceOnly={p.practice === "1"}
      initialMode={mode}
      initialCount={
        p.size === "5"
          ? 5
          : p.size === "20"
            ? 20
            : p.size === "10"
              ? 10
              : undefined
      }
      startImmediately={p.start === "1"}
      resume={p.resume === "1"}
      sessionPath={href}
      returnTo={p.back ? safeReturn(p.back, "/study") : undefined}
    />
  );
}
