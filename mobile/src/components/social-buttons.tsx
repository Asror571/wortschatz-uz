import { useEffect, useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { Action, useUI } from "./ui";
import { useAuth } from "../lib/auth-provider";
import { connectedProviders, type SocialProvider } from "../shared/auth/social";
import { readProviders, socialBuildReady, startSocialAuth } from "../lib/social-auth";
import { t } from "../lib/copy";

export function SocialButtons() {
  const { s } = useUI(), auth = useAuth();
  const [providers, setProviders] = useState({ google: false, telegram: false });
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const linked = connectedProviders(auth.session?.user.identities ?? []);
  useEffect(() => {
    const controller = new AbortController();
    void readProviders(controller.signal).then((value) => { if (!controller.signal.aborted) setProviders(value); }).catch(() => { if (!controller.signal.aborted) setNetworkError(true); }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);
  async function start(provider: SocialProvider) {
    if (busy) return;
    setBusy(true); setFailed(false);
    try {
      const done = await startSocialAuth(provider, auth.session ? "link" : "login");
      if (done) router.replace("/profile");
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  return <>
    <Text style={s.body}>{t("sameAccount")}</Text>
    {(["telegram", "google"] as const).map((provider) => <Action
      key={provider} secondary={provider === "google"}
      title={t(linked[provider] ? (provider === "google" ? "googleConnected" : "telegramConnected") : auth.session ? (provider === "google" ? "linkGoogle" : "linkTelegram") : (provider === "google" ? "googleLogin" : "telegramLogin"))}
      disabled={!auth.available || !auth.ready || !socialBuildReady || loading || busy || !providers[provider] || linked[provider]}
      onPress={() => void start(provider)}
    />)}
    {auth.session ? <Text style={s.caption}>{t("linkAccountHint")}</Text> : null}
    {!socialBuildReady ? <Text style={s.caption}>{t("authBuildRequired")}</Text> : networkError ? <Text style={s.caption}>{t("authNetworkError")}</Text> : !loading && !providers.google && !providers.telegram ? <Text style={s.caption}>{t("socialSetupPending")}</Text> : null}
    {busy ? <Text accessibilityRole="alert" style={s.body}>{t("authCompleting")}</Text> : null}
    {failed ? <Text accessibilityRole="alert" style={s.body}>{t("socialAuthError")}</Text> : null}
  </>;
}
