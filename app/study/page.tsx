import { redirect } from "next/navigation";
import { StudyHub } from "@/components/study/hub";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const p = await searchParams;
  if (
    Object.keys(p).some((key) =>
      [
        "category",
        "categories",
        "mode",
        "intro",
        "practice",
        "article",
        "review",
      ].includes(key),
    )
  ) {
    const q = new URLSearchParams(
      Object.entries(p).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
    redirect("/study/session?" + q);
  }
  return <StudyHub />;
}
