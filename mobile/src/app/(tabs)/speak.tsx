import { useCallback, useEffect, useState, useRef } from "react";
import { Text, View, Switch, AppState, Pressable } from "react-native";
import { router, useIsFocused } from "expo-router";
import { Screen, Card, Action, Icon, useUI } from "../../components/ui";
import { Button, Modal } from "../../components/design";
import { useAuth } from "../../lib/auth-provider";
import { mobileEnv } from "../../lib/env";
import { t } from "../../lib/copy";
import { catalog } from "../../lib/catalog";
import { createAudio } from "../../lib/speak-audio";
import { callSpeak, useSpeak, SpeakError } from "../../shared/speak/controller";
import {
  levels,
  secondsLeft,
  type SpeakInput,
} from "../../shared/speak/schema";
export default function Speak() {
  const focused = useIsFocused(),
    { session } = useAuth();
  const [foreground, setForeground] = useState(
    () => AppState.currentState !== "background",
  );
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (value) =>
      setForeground(value !== "background"),
    );
    return () => subscription.remove();
  }, []);
  return focused && foreground ? (
    <SpeakBody key={session?.user.id ?? "guest"} />
  ) : null;
}
function SpeakBody() {
  const { s, C } = useUI(),
    { session } = useAuth();
  const [audio] = useState(createAudio),
    [level, setLevel] = useState<(typeof levels)[number]>("A1"),
    [adult, setAdult] = useState(false),
    [consent, setConsent] = useState(false),
    [report, setReport] = useState(false),
    [rated, setRated] = useState(false);
  const userId = session?.user.id;
  const accessToken = useRef(session?.access_token);
  useEffect(() => {
    accessToken.current = session?.access_token;
  }, [session?.access_token]);
  const api = useCallback(
    async (body: SpeakInput) => {
      const token = accessToken.current;
      if (!userId || !token || !mobileEnv) throw new SpeakError("login");
      return callSpeak(mobileEnv.api, body, token);
    },
    [userId],
  );
  const call = useSpeak(api, audio, session?.user.id ?? "guest"),
    status = call.data?.status;
  const matched = status?.state === "matched",
    waiting = status?.state === "waiting";
  const act = call.act;
  useEffect(() => {
    const sub = AppState.addEventListener("change", (value) => {
      if (value !== "active" && (matched || waiting))
        void act({ action: "leave" });
    });
    return () => sub.remove();
  }, [matched, waiting, act]);
  const prompts = catalog.words
    .filter((w) => w.lektion === 1 && w.lemma.endsWith("?"))
    .slice(0, 3);
  const elapsed = waiting
    ? Math.max(0, Math.floor((call.now - Date.parse(status.queued_at)) / 1000))
    : 0;
  return (
    <Screen title={t("speakTitle")}>
      <Text style={s.body}>{t("speakIntro")}</Text>
      <Card>
        {call.error ? (
          <Text accessibilityRole="alert" style={s.body}>
            {t(
              call.error === "login"
                ? "speakLoginDetail"
                : call.error === "permission"
                  ? "speakPermission"
                  : call.error === "unavailable"
                    ? "speakUnavailable"
                    : call.error === "rateLimit"
                      ? "speakRateLimit"
                      : "speakNetwork",
            )}
          </Text>
        ) : null}
        {!call.data && call.error && session ? (
          <Action title={t("speakRetry")} onPress={() => void call.refresh()} />
        ) : null}
        {!session ? (
          <Action
            title={t("speakLogin")}
            onPress={() => router.push("/login")}
          />
        ) : matched ? (
          <>
            <Icon name="chatbubbles-outline" size={32} />
            <Text style={s.h2}>{t("speakPeer", { level: status.level })}</Text>
            <Text style={s.h2}>
              {t("speakRemaining", {
                seconds: secondsLeft(status.ends_at, call.now),
              })}
            </Text>
            <Text accessibilityLiveRegion="polite" style={s.body}>
              {t(
                call.transport === "connected"
                  ? "speakConnected"
                  : call.transport === "reconnecting"
                    ? "speakReconnecting"
                    : call.transport === "lost"
                      ? "speakLost"
                      : call.transport === "playback"
                        ? "speakPlayback"
                        : "speakConnecting",
              )}
            </Text>
            {call.transport === "lost" ? (
              <Action title={t("speakRetry")} onPress={call.reconnect} />
            ) : null}
            {call.transport === "playback" ? (
              <Action title={t("speakPlay")} onPress={() => void call.play()} />
            ) : null}
            <Text style={s.h2}>{t("speakTopic")}</Text>
            <Text style={s.body}>{t("speakPromptsHint")}</Text>
            {prompts.map((word) => (
              <Text key={word.id} style={s.h2}>
                {word.lemma}
              </Text>
            ))}
            <Action
              title={t(call.muted ? "speakUnmute" : "speakMute")}
              secondary
              disabled={
                call.transport === "connecting" || call.transport === "lost"
              }
              onPress={() => void call.toggleMute()}
            />
            <Action
              title={t("speakEnd")}
              disabled={call.busy}
              onPress={() => void call.act({ action: "leave" })}
            />
            <Action
              title={t("speakReport")}
              secondary
              onPress={() => setReport(true)}
            />
            <Action
              title={t("speakBlock")}
              secondary
              disabled={call.busy}
              onPress={() =>
                void call.act({
                  action: "block",
                  session_id: status.session_id,
                })
              }
            />
          </>
        ) : waiting ? (
          <>
            <Text style={s.h2}>{t("speakWaiting")}</Text>
            <Text style={s.body}>
              {t("speakWaitingTime", { seconds: elapsed })}
            </Text>
            {elapsed >= 45 ? (
              <Text style={s.body}>{t("speakQuiet")}</Text>
            ) : null}
            <Action
              title={t("speakCancel")}
              secondary
              disabled={call.busy}
              onPress={() => void call.act({ action: "leave" })}
            />
          </>
        ) : (
          <>
            {status?.state === "ended" ? (
              <>
                <Text style={s.h2}>{t("speakEnded")}</Text>
                <Text style={s.body}>{t("speakEndedDetail")}</Text>
                {status.session_id ? (
                  <>
                    <Text style={s.body}>
                      {t(rated ? "speakRated" : "speakRate")}
                    </Text>
                    <View
                      style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                    >
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <View key={rating} style={{ minWidth: 48 }}>
                          <Button
                            label={String(rating)}
                            variant="secondary"
                            disabled={rated || call.busy}
                            onPress={() =>
                              void call
                                .act({
                                  action: "feedback",
                                  session_id: status.session_id!,
                                  rating,
                                })
                                .then((ok) => {
                                  if (ok) setRated(true);
                                })
                            }
                          />
                        </View>
                      ))}
                    </View>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <Text style={s.h2}>{t("speakHuman")}</Text>
                <Text style={s.body}>{t("speakHumanDetail")}</Text>
              </>
            )}
            <Text style={s.h2}>{t("speakLevel")}</Text>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t("speakLevel")}
              style={s.chips}
            >
              {levels.map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  aria-checked={level === value}
                  accessibilityState={{ checked: level === value }}
                  onPress={() => setLevel(value)}
                  style={[
                    s.chip,
                    { flexBasis: "28%", flexGrow: 1 },
                    level === value && {
                      borderColor: C.blue,
                      backgroundColor: C.pale,
                    },
                  ]}
                >
                  <Text style={s.caption}>{value}</Text>
                </Pressable>
              ))}
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Switch
                style={{ minHeight: 48 }}
                accessibilityLabel={t("speakAdult")}
                value={adult}
                onValueChange={setAdult}
              />
              <Text style={[s.body, { flex: 1 }]}>{t("speakAdult")}</Text>
            </View>
            <Text style={s.body}>{t("speakPermissionHint")}</Text>
            <Action
              title={t("speakStart")}
              disabled={!adult || !call.data?.enabled || call.busy}
              onPress={() => {
                setRated(false);
                void call.act({ action: "join", level, adult: true });
              }}
            />
            {call.data && !call.data.enabled ? (
              <Text style={s.body}>{t("speakUnavailable")}</Text>
            ) : null}
          </>
        )}
        <Text style={s.caption}>{t("speakPrivacy")}</Text>
      </Card>
      <Card>
        <Icon name="sparkles-outline" />
        <Text style={s.caption}>{t("speakSoon")}</Text>
        <Text style={s.h2}>{t("speakAi")}</Text>
        <Text style={s.body}>{t("speakAiDetail")}</Text>
        {call.data?.waitlisted ? (
          <Text style={s.body}>{t("speakWaitlisted")}</Text>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Switch
              style={{ minHeight: 48 }}
              accessibilityLabel={t("speakConsent")}
              value={consent}
              onValueChange={setConsent}
            />
            <Text style={[s.body, { flex: 1 }]}>{t("speakConsent")}</Text>
          </View>
        )}
        {session ? (
          <Action
            title={t(call.data?.waitlisted ? "speakWithdraw" : "speakNotify")}
            secondary
            disabled={call.busy || (!consent && !call.data?.waitlisted)}
            onPress={() =>
              void call.act(
                call.data?.waitlisted
                  ? { action: "unwaitlist" }
                  : { action: "waitlist", consent: true },
              )
            }
          />
        ) : (
          <Action
            title={t("speakLogin")}
            onPress={() => router.push("/login")}
          />
        )}
      </Card>
      <Modal
        open={report}
        onOpenChange={setReport}
        title={t("speakReportTitle")}
        closeLabel={t("speakClose")}
      >
        <Text style={s.body}>{t("speakReportDetail")}</Text>
        {matched
          ? (["abuse", "unsafe", "other"] as const).map((reason) => (
              <Action
                key={reason}
                title={t(
                  reason === "abuse"
                    ? "speakAbuse"
                    : reason === "unsafe"
                      ? "speakUnsafe"
                      : "speakOther",
                )}
                secondary
                disabled={call.busy}
                onPress={() =>
                  void call
                    .act({
                      action: "report",
                      session_id: status.session_id,
                      reason,
                    })
                    .then((ok) => {
                      if (ok) setReport(false);
                    })
                }
              />
            ))
          : null}
      </Modal>
    </Screen>
  );
}
