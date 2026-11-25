"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell } from "@/components/learning/shell";
import { Card, Badge } from "@/components/ui/primitives";
import { Icon } from "@/components/design/icon";
export function SpeakPreview() {
  const t = useTranslations("Screens");
  return (
    <Shell>
      <Card className="mx-auto max-w-xl p-6 text-center sm:p-10">
        <span className="path-icon mx-auto mb-6">
          <Icon name="chat" className="size-8" />
        </span>
        <Badge tone="accent">{t("soon")}</Badge>
        <h1 className="mt-5 text-3xl font-bold">{t("speakTitle")}</h1>
        <p className="mt-4 leading-7 text-[var(--ds-muted)]">
          {t("speakDetail")}
        </p>
        <Link href="/study" className="primary-link mt-7 w-full">
          {t("studyLink")}
        </Link>
      </Card>
    </Shell>
  );
}
