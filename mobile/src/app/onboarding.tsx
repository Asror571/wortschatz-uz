import { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Card, Action, Companion, useUI } from "../components/ui";
import { useNative } from "../lib/provider";
import { catalog } from "../lib/catalog";
import { t } from "../lib/copy";
import type { MobileProfile } from "../shared/mobile/schema";
export default function Onboarding() {
  const { C, s } = useUI(),
    { data, saveProfile, start, busy } = useNative(),
    [step, setStep] = useState(0),
    [purpose, setPurpose] = useState<MobileProfile["purpose"]>(
      data.profile?.purpose ?? "work",
    ),
    [level, setLevel] = useState<MobileProfile["level"]>(
      data.profile?.level ?? "zero",
    ),
    [minutes, setMinutes] = useState<MobileProfile["minutes_goal"]>(
      data.profile?.minutes_goal ?? 5,
    );
  async function finish(quick = false) {
    await saveProfile({
      purpose: quick ? "work" : purpose,
      level: quick ? "zero" : level,
      minutes_goal: quick ? 5 : minutes,
      completed_at: new Date().toISOString(),
    });
    if (data.draft && data.draft.stage !== "done") {
      router.replace("/session");
      return;
    }
    await start(catalog.words, t("session"));
    router.replace("/session");
  }
  return (
    <Screen title={t("personalPlan")} back>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <View style={{ flex: 1, gap: 8 }}>
          <Text accessibilityRole="header" style={s.title}>
            {t("onboardingTitle")}
          </Text>
          <Text style={s.body}>{t("onboardingHint")}</Text>
        </View>
        <Companion />
      </View>
      <Card>
        <Text style={s.caption}>{step + 1} / 3</Text>
        <Text style={s.h2}>
          {t(
            (["purposeQuestion", "levelQuestion", "minutesQuestion"] as const)[
              step
            ],
          )}
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t(
            (["purposeQuestion", "levelQuestion", "minutesQuestion"] as const)[
              step
            ],
          )}
          style={{ gap: 8 }}
        >
          {step === 0
            ? (["work", "study", "exam", "travel", "hobby"] as const).map(
                (value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    aria-checked={purpose === value}
                    accessibilityState={{ checked: purpose === value }}
                    onPress={() => setPurpose(value)}
                    style={[
                      s.chip,
                      purpose === value && {
                        backgroundColor: C.pale,
                        borderColor: C.blue,
                      },
                    ]}
                  >
                    <Text style={s.h2}>
                      {t(
                        (
                          {
                            work: "purposeWork",
                            study: "purposeStudy",
                            exam: "purposeExam",
                            travel: "purposeTravel",
                            hobby: "purposeHobby",
                          } as const
                        )[value],
                      )}
                    </Text>
                  </Pressable>
                ),
              )
            : step === 1
              ? (["zero", "A1", "A2", "B1+"] as const).map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    aria-checked={level === value}
                    accessibilityState={{ checked: level === value }}
                    onPress={() => setLevel(value)}
                    style={[
                      s.chip,
                      level === value && {
                        backgroundColor: C.pale,
                        borderColor: C.blue,
                      },
                    ]}
                  >
                    <Text style={s.h2}>
                      {value === "zero" ? t("levelZero") : value}
                    </Text>
                  </Pressable>
                ))
              : ([5, 10, 15, 20] as const).map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    aria-checked={minutes === value}
                    accessibilityState={{ checked: minutes === value }}
                    onPress={() => setMinutes(value)}
                    style={[
                      s.chip,
                      minutes === value && {
                        backgroundColor: C.pale,
                        borderColor: C.blue,
                      },
                    ]}
                  >
                    <Text style={s.h2}>
                      {t("minutesValue", { count: value })}
                    </Text>
                  </Pressable>
                ))}
        </View>
        {step === 1 ? <Text style={s.body}>{t("levelHint")}</Text> : null}
        <Action
          title={t(step === 2 ? "startMyLesson" : "continue")}
          disabled={busy}
          onPress={() =>
            step < 2 ? setStep(step + 1) : void finish().catch(() => {})
          }
        />
        {step > 0 ? (
          <Action
            secondary
            title={t("back")}
            onPress={() => setStep(step - 1)}
          />
        ) : null}
      </Card>
      <Action
        secondary
        title={t("quickStart")}
        disabled={busy}
        onPress={() => void finish(true).catch(() => {})}
      />
    </Screen>
  );
}
