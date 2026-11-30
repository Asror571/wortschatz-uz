import { useState } from "react";
import { Text } from "react-native";
import { Card, useUI } from "./ui";
import { SegmentedControl } from "./design";
import { t, useAppLocale, changeLocale } from "../lib/copy";
import { locales, localeNames, parseLocale } from "../shared/i18n/locales";
export function Language() {
  const { s } = useUI(),
    locale = useAppLocale(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  return (
    <Card>
      <Text style={s.h2}>{t("localeLabel")}</Text>
      <Text style={s.body}>{t("localeDetail")}</Text>
      <SegmentedControl
        label={t("localeLabel")}
        value={locale}
        options={locales.map((id) => ({
          id,
          label: localeNames[id],
          disabled: busy,
        }))}
        onValueChange={(value) => {
          setBusy(true);
          setError(false);
          void changeLocale(parseLocale(value))
            .catch(() => setError(true))
            .finally(() => setBusy(false));
        }}
      />
      {error ? (
        <Text accessibilityRole="alert" style={s.body}>
          {t("localeSaveError")}
        </Text>
      ) : null}
    </Card>
  );
}
