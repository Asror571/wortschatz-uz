import { Diagnostics } from "../../components/diagnostics";
import { Language } from "../../components/language";
import { SegmentedControl } from "../../components/design";
import { AccountCard } from "../../components/account-card";
import { ProgressPanel } from "../../components/progress-panel";
import { Text, View, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Card, ModeCard, useUI } from "../../components/ui";
import { useAppearance } from "../../lib/appearance-provider";
import { useNative } from "../../lib/provider";

import { t } from "../../lib/copy";
import { catalog } from "../../lib/catalog";
export default function Profile() {
  const { C, s } = useUI();
  const appearance = useAppearance();
  const { data, goal, busy } = useNative();
  return (
    <Screen title={t("profile")}>
      <AccountCard />
      <Language />
      <Diagnostics />
      <ModeCard
        title={t("personalPlan")}
        detail={
          data.profile
            ? t("planSummary", {
                minutes: data.profile.minutes_goal,
                level:
                  data.profile.level === "zero"
                    ? t("levelZero")
                    : data.profile.level,
              })
            : t("planHint")
        }
        icon="compass-outline"
        onPress={() => router.push("/onboarding")}
      />
      <ProgressPanel />
      <Card>
        <Text style={s.h2}>{t("goal")}</Text>
        <SegmentedControl
          label={t("goal")}
          value={String(data.goal)}
          options={[5, 10, 20].map((value) => ({
            id: String(value),
            label: t("goalValue", { count: value }),
            disabled: busy,
          }))}
          onValueChange={(value) =>
            void goal(value === "5" ? 5 : value === "20" ? 20 : 10).catch(
              () => {},
            )
          }
        />
      </Card>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("appearance")}
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("appearance")}
          style={s.chips}
        >
          {(["light", "dark", "system"] as const).map((theme) => (
            <Pressable
              key={theme}
              aria-checked={appearance.settings.theme === theme}
              accessibilityRole="radio"
              accessibilityState={{
                checked: appearance.settings.theme === theme,
              }}
              disabled={appearance.busy}
              onPress={() => void appearance.update({ theme })}
              style={[
                s.chip,
                appearance.settings.theme === theme && {
                  borderColor: C.blue,
                  backgroundColor: C.pale,
                },
              ]}
            >
              <Text style={s.caption}>{t(theme)}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.h2}>{t("textSize")}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("textSize")}
          style={s.chips}
        >
          {([false, true] as const).map((largeText) => (
            <Pressable
              key={String(largeText)}
              aria-checked={appearance.settings.largeText === largeText}
              accessibilityRole="radio"
              accessibilityState={{
                checked: appearance.settings.largeText === largeText,
              }}
              disabled={appearance.busy}
              onPress={() => void appearance.update({ largeText })}
              style={[
                s.chip,
                appearance.settings.largeText === largeText && {
                  borderColor: C.blue,
                  backgroundColor: C.pale,
                },
              ]}
            >
              <Text style={s.caption}>
                {t(largeText ? "largeText" : "standardText")}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <ModeCard
        title={t("saved")}
        detail={t("savedHint")}
        icon="bookmark-outline"
        count={data.stars.length}
        onPress={() =>
          router.push({ pathname: "/collection/[id]", params: { id: "saved" } })
        }
      />
      <Card>
        <Text style={s.body}>
          {t("loaded", { count: catalog.words.length })}
        </Text>
        <Text style={s.body}>{t("offline")}</Text>
        <Text style={s.caption}>{t("source")}</Text>
      </Card>
    </Screen>
  );
}
