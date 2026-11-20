"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell } from "@/components/learning/shell";
import { CollectionHeader } from "./shared";
import { Icon, type IconName } from "@/components/design/icon";
export function ProfileHome() {
  const t = useTranslations("Nav");
  return (
    <Shell>
      <CollectionHeader
        title={t("profile")}
        parent="/"
        parentLabel={t("home")}
      />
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
            className="surface flex items-center gap-4 p-6"
          >
            <Icon
              name={item.icon as IconName}
              className="size-6 shrink-0 text-primary"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold">{t(item.title)}</span>
              <span className="mt-2 block text-base leading-7 text-slate-600">
                {t(item.detail)}
              </span>
            </span>
            <Icon name="chevron" className="size-4" />
          </Link>
        ))}
      </div>
    </Shell>
  );
}
