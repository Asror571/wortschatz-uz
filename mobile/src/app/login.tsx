import { SocialButtons } from "../components/social-buttons";
import { useState } from "react";
import { Text, TextInput } from "react-native";
import { router } from "expo-router";
import { Screen, Card, Action, useUI } from "../components/ui";
import { nativeAuth } from "../lib/auth-client";
import { emailAuthEnabled } from "../lib/env";
import { t } from "../lib/copy";
export default function Login() {
  const { C, s } = useUI(),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [signUp, setSignUp] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<"authError" | "confirmEmail" | null>(null);
  async function submit() {
    if (!nativeAuth || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = signUp
        ? await nativeAuth.auth.signUp({ email: email.trim(), password })
        : await nativeAuth.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
      if (result.error) throw result.error;
      setPassword("");
      if (result.data.session) router.replace("/profile");
      else setMessage("confirmEmail");
    } catch {
      setMessage("authError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen title={t("signIn")} back>
      <Card>
        <Text style={s.h2}>{t(signUp ? "signUp" : "signIn")}</Text>
        <Text style={s.body}>{t(emailAuthEnabled ? "accountHint" : "socialAccountHint")}</Text>
        <SocialButtons />
        {nativeAuth && emailAuthEnabled ? (
          <>
            <Text style={s.body}>{t("email")}</Text>
            <TextInput
              accessibilityLabel={t("email")}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              style={s.input}
              placeholderTextColor={C.muted}
              editable={!busy}
            />
            <Text style={s.body}>{t(signUp ? "passwordNew" : "password")}</Text>
            <TextInput
              accessibilityLabel={t(signUp ? "passwordNew" : "password")}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete={signUp ? "new-password" : "current-password"}
              secureTextEntry
              style={s.input}
              editable={!busy}
            />
            {message ? (
              <Text accessibilityRole="alert" style={s.body}>
                {t(message)}
              </Text>
            ) : null}
            <Action
              title={t(signUp ? "createAccount" : "signIn")}
              disabled={busy || !email.includes("@") || password.length < (signUp ? 8 : 1)}
              onPress={() => void submit()}
            />
            <Action
              secondary
              title={t(signUp ? "haveAccount" : "needAccount")}
              disabled={busy}
              onPress={() => {
                setSignUp(!signUp);
                setMessage(null);
              }}
            />
          </>
        ) : !nativeAuth ? (
          <Text style={s.body}>{t("nativeAuthOnly")}</Text>
        ) : null}
        <Action
          secondary
          title={t("guestContinue")}
          onPress={() => router.replace("/")}
        />
      </Card>
    </Screen>
  );
}
