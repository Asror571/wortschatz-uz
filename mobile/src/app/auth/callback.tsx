import { useEffect, useState } from "react";
import { Text } from "react-native";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { Screen, Card, Action, useUI } from "../../components/ui";
import { finishSocialAuth } from "../../lib/social-auth";
import { t } from "../../lib/copy";
export default function Callback() {
  const url = Linking.useURL();
  const { s } = useUI();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!url) return;
    let active = true;
    void finishSocialAuth(url).then(() => {
      if (active) router.replace("/profile");
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [url]);
  return <Screen title={t("signIn")}><Card>
    <Text accessibilityRole={failed ? "alert" : undefined} style={s.body}>{t(failed ? "socialAuthError" : "authCompleting")}</Text>
    {failed ? <Action title={t("signIn")} onPress={() => router.replace("/login")} /> : null}
  </Card></Screen>;
}
