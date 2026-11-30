"use client";
import { Language } from "@/components/preferences/language";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell } from "@/components/learning/shell";
import { Avatar, Card } from "@/components/ui/primitives";
import { useLearning } from "@/components/learning/provider";
import { learningInsights } from "@/lib/learning/insights";
import { CollectionHeader } from "./shared";
import { Icon, type IconName } from "@/components/design/icon";
export function ProfileHome() {
  const t = useTranslations("Nav");
  const screen = useTranslations("Screens");
  const { catalog, states, now } = useLearning();
  const info = learningInsights(catalog?.words ?? [], states, new Date(now));
  const name = catalog?.user?.display_name || screen("guest");
  return (
    <Shell>
      <CollectionHeader
        title={t("profile")}
        parent="/"
        parentLabel={t("home")}
      />
      <Card className="mt-6 p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <Avatar label={name} initials={name.slice(0, 2)} />
          <div>
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="mt-1 text-sm text-[var(--ds-muted)]">
              {screen("profileTitle")}
            </p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5">
          {[
            { value: info.seen, label: "seen" },
            { value: info.mastered, label: "mastered" },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-2xl font-bold tabular-nums">{item.value}</p>
              <p className="mt-1 text-sm text-[var(--ds-muted)]">
                {screen(item.label)}
              </p>
            </div>
          ))}
        </div>
      </Card>
      <Language />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          {
            href: "/progress",
            title: "progress",
            detail: "progressDetail",
            icon: "chart",
          },
          {
            href: "/study/my-words",
            title: "myWords",
            detail: "personalDetail",
            icon: "flag",
          },
          {
            href: "/login",
            title: "account",
            detail: "accountDetail",
            icon: "user",
          },
          {
            href: "/profile/settings",
            title: "preferences",
            detail: "preferencesDetail",
            icon: "target",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="surface interactive-card group flex items-center gap-4 rounded-2xl p-6"
          >
            <Icon
              name={item.icon as IconName}
              className="size-6 shrink-0 text-primary"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold">{t(item.title)}</span>
              <span className="mt-2 block text-sm leading-6 text-[var(--ds-muted)]">
                {t(item.detail)}
              </span>
            </span>
            <Icon name="chevron" className="size-4 text-[var(--ds-muted)] transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </Shell>
  );
}
