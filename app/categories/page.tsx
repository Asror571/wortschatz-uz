import { getTranslations } from "next-intl/server";
import { CategoryGrid } from "@/components/learning/categories";
import { Shell } from "@/components/learning/shell";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const t = await getTranslations("Learn");
  const { view } = await searchParams;
  return (
    <Shell>
      <p className="eyebrow">{t("lessonEyebrow")}</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
        {t("categories")}
      </h1>
      <p className="mt-3 mb-7 max-w-xl text-base leading-7 text-slate-600">
        {t("lessonIntro")}
      </p>
      <CategoryGrid
        initialView={view === "topic" || view === "lesson" ? view : undefined}
      />
    </Shell>
  );
}
