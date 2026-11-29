import { useEffect } from "react";
import { Text, View, Switch } from "react-native";
import { Card, useUI } from "./ui";
import { useAppearance } from "../lib/appearance-provider";
import { t } from "../lib/copy";
import { setMetricConsent } from "../lib/monitoring";
export function Diagnostics() {
  const { s } = useUI(),
    appearance = useAppearance();
  useEffect(() => {
    setMetricConsent(appearance.settings.diagnostics);
  }, [appearance.settings.diagnostics]);
  return (
    <Card>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Switch
          style={{ minHeight: 48 }}
          accessibilityLabel={t("diagnosticsLabel")}
          value={appearance.settings.diagnostics}
          disabled={appearance.busy}
          onValueChange={(value) => {
            void appearance.update({ diagnostics: value });
          }}
        />
        <Text style={[s.h2, { flex: 1 }]}>{t("diagnosticsLabel")}</Text>
      </View>
      <Text style={s.body}>{t("diagnosticsDetail")}</Text>
      <Text style={s.caption}>{t("diagnosticsRestart")}</Text>
    </Card>
  );
}
