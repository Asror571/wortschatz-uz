"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  ArticleBadge,
  Avatar,
  Badge,
  Card,
  EmptyState,
  Input,
  ListItem,
  ProgressBar,
  ProgressRing,
  Skeleton,
  Toast,
} from "@/components/ui/primitives";
import { BottomSheet, Modal } from "@/components/ui/modal";
import { SegmentedControl, Tabs } from "@/components/ui/selection";
export function DesignPreview() {
  const t = useTranslations("DesignSystem");
  const brand = useTranslations("Auth");
  const [theme, setTheme] = useState("light"),
    [tab, setTab] = useState("learn"),
    [error, setError] = useState(false),
    [modal, setModal] = useState(false),
    [sheet, setSheet] = useState(false),
    [toast, setToast] = useState<string | null>(null),
    [value, setValue] = useState(35);
  const previousTheme = useRef<string | undefined>(undefined);
  useEffect(() => {
    previousTheme.current = document.documentElement.dataset.theme;
    return () => {
      if (previousTheme.current)
        document.documentElement.dataset.theme = previousTheme.current;
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const tabs = [
    { id: "learn", label: t("learn"), content: <p>{t("learnPanel")}</p> },
    { id: "review", label: t("review"), content: <p>{t("reviewPanel")}</p> },
    { id: "locked", label: t("disabled"), disabled: true, content: null },
  ];
  return (
    <main className="ds-preview">
      <header className="ds-preview-header">
        <span className="ds-preview-brand">{brand("brand")}</span>
        <Badge>{t("localOnly")}</Badge>
        <h1>{t("title")}</h1>
        <p className="ds-help">{t("description")}</p>
      </header>
      <SegmentedControl
        label={t("theme")}
        options={[
          { id: "light", label: t("light") },
          { id: "dark", label: t("dark") },
        ]}
        value={theme}
        onValueChange={setTheme}
      />
      <div className="ds-preview-grid">
        <Card>
          <h2>{t("buttons")}</h2>
          <div className="ds-preview-stack">
            <Button onClick={() => setToast(t("toastMessage"))}>
              {t("primary")}
            </Button>
            <Button variant="secondary">{t("secondary")}</Button>
            <Button variant="ghost">{t("ghost")}</Button>
            <Button disabled>{t("disabled")}</Button>
            <Button loading>{t("loading")}</Button>
          </div>
        </Card>
        <Card>
          <h2>{t("input")}</h2>
          <form
            className="ds-preview-stack"
            onSubmit={(event) => {
              event.preventDefault();
              setToast(t("toastMessage"));
            }}
          >
            <Input
              label={t("name")}
              hint={t("inputHint")}
              error={error ? t("inputError") : undefined}
              autoComplete="given-name"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => setError(!error)}
            >
              {t("toggleError")}
            </Button>
          </form>
        </Card>
        <Card>
          <h2>{t("identity")}</h2>
          <div className="ds-preview-row">
            <Avatar label={t("avatar")} initials="W" />
            <Badge tone="success">{t("success")}</Badge>
            <Badge tone="accent">{t("accent")}</Badge>
          </div>
          <div className="ds-preview-row">
            {(["der", "die", "das"] as const).map((article) => (
              <ArticleBadge key={article} article={article} />
            ))}
          </div>
          <p className="ds-glyphs">{t("glyphs")}</p>
        </Card>
        <Card>
          <h2>{t("progress")}</h2>
          <ProgressRing value={value} total={100} label={t("ring")} />
          <ProgressBar value={value} total={100} label={t("bar")} />
          <Button
            variant="secondary"
            onClick={() => setValue((value + 10) % 110)}
          >
            {t("increase")}
          </Button>
        </Card>
        <Card>
          <h2>{t("tabs")}</h2>
          <Tabs
            items={tabs}
            value={tab}
            onValueChange={setTab}
            label={t("tabs")}
          />
        </Card>
        <Card>
          <h2>{t("states")}</h2>
          <Skeleton />
          <Skeleton className="w-2/3" />
          <EmptyState
            title={t("emptyTitle")}
            description={t("emptyDescription")}
            action={
              <Button
                variant="secondary"
                onClick={() => setToast(t("toastMessage"))}
              >
                {t("retry")}
              </Button>
            }
          />
        </Card>
        <Card>
          <h2>{t("lists")}</h2>
          <ListItem
            title={t("listTitle")}
            description={t("listDescription")}
            leading={<Avatar label={t("avatar")} initials="W" />}
            trailing="›"
            onClick={() => setSheet(true)}
          />
          <ListItem title={t("disabled")} onClick={() => {}} disabled />
        </Card>
        <Card>
          <h2>{t("overlays")}</h2>
          <div className="ds-preview-stack">
            <Button onClick={() => setModal(true)}>{t("openModal")}</Button>
            <Button variant="secondary" onClick={() => setSheet(true)}>
              {t("openSheet")}
            </Button>
          </div>
        </Card>
      </div>
      <Modal
        open={modal}
        onOpenChange={setModal}
        title={t("modalTitle")}
        description={t("modalDescription")}
        closeLabel={t("close")}
      >
        <Input label={t("name")} />
        <Button onClick={() => setModal(false)}>{t("done")}</Button>
      </Modal>
      <BottomSheet
        open={sheet}
        onOpenChange={setSheet}
        title={t("sheetTitle")}
        description={t("modalDescription")}
        closeLabel={t("close")}
      >
        <Button onClick={() => setSheet(false)}>{t("done")}</Button>
      </BottomSheet>
      <Toast
        message={toast}
        onDismiss={() => setToast(null)}
        closeLabel={t("close")}
      />
    </main>
  );
}
