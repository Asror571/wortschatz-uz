import { SocialButtons } from "./social-buttons";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { Card, Action, Icon, useUI } from "./ui";
import { useNative } from "../lib/provider";
import { useAuth } from "../lib/auth-provider";
import { t } from "../lib/copy";
import { selectPending } from "../shared/mobile/schema";
export function AccountCard() {
  const { s } = useUI(),
    auth = useAuth(),
    { data, sync, syncing, syncStatus, importLocal } = useNative();
  const pending = selectPending(data.events, data.synced_ids ?? [], data.events.length).length;
  return (
    <Card>
      <View style={s.iconBox}>
        <Icon name={auth.session ? "cloud-done-outline" : "person-outline"} />
      </View>
      <Text style={s.h2}>{t(auth.session ? "accountConnected" : "local")}</Text>
      {auth.session ? (
        <>
          <Text style={s.body}>
            {auth.session.user.email ?? t("accountConnected")}
          </Text>
          <Text style={s.body}>{t("syncPending", { count: pending })}</Text>
          <Text style={s.caption}>
            {t(
              syncing
                ? "syncBusy"
                : syncStatus === "held"
                  ? "syncHeld"
                  : syncStatus === "error"
                    ? "syncError"
                    : syncStatus === "done"
                      ? "syncDone"
                      : "syncReady",
            )}
          </Text>
          <Action
            title={t("syncNow")}
            disabled={syncing}
            onPress={() => void sync()}
          />
          <Action
            secondary
            title={t("importGuest")}
            disabled={syncing}
            onPress={() => void importLocal().catch(() => {})}
          />
          <Text style={s.body}>{t("importGuestHint")}</Text>
          <SocialButtons />
          <Action
            secondary
            title={t("signOut")}
            disabled={syncing}
            onPress={() => void auth.logout().catch(() => {})}
          />
        </>
      ) : (
        <>
          <Text style={s.body}>{t("localDetail")}</Text>
          <Action title={t("signIn")} onPress={() => router.push("/login")} />
        </>
      )}
    </Card>
  );
}
