import { Text, View } from "react-native";
import { Card, Icon, useUI } from "./ui";
import { useNative } from "../lib/provider";
import { catalog } from "../lib/catalog";
import { insights, badgeIds } from "../lib/insights";
import { t } from "../lib/copy";
export function ProgressPanel() {
  const { C, s } = useUI(),
    { data, now } = useNative(),
    info = insights(data, catalog.words, new Date(now));
  return (
    <>
      <Card>
        <Text style={s.h2}>{t("minutesGoal")}</Text>
        <Text style={s.title}>
          {info.todayMinutes.toFixed(1)} / {data.profile?.minutes_goal ?? 5}
        </Text>
        <Text style={s.body}>{t("minutesMeasured")}</Text>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={t("minutesGoal")}
          accessibilityValue={{
            min: 0,
            max: data.profile?.minutes_goal ?? 5,
            now: Math.min(data.profile?.minutes_goal ?? 5, info.todayMinutes),
          }}
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: C.border,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: 6,
              backgroundColor: C.blue,
              width: `${Math.min(100, (info.todayMinutes / (data.profile?.minutes_goal ?? 5)) * 100)}%`,
            }}
          />
        </View>
      </Card>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("myProgress")}
        </Text>
        <Text style={s.title}>{info.xp} XP</Text>
        <Text style={s.body}>{t("activityLevel", { count: info.level })}</Text>
        <Text style={s.body}>{t("streak", { count: info.streak })}</Text>
        <Text style={s.body}>
          {t("accuracy", {
            value: info.accuracy === null ? "—" : `${info.accuracy}%`,
          })}
        </Text>
        <Text style={s.caption}>
          {t(data.cloud ? "verifiedProgress" : "localProgress")}
        </Text>
      </Card>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("weekly")}
        </Text>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end" }}>
          {info.weekly.map((day) => (
            <View
              key={day.date}
              accessibilityLabel={`${day.date}: ${day.count}`}
              style={{ flex: 1, alignItems: "center", gap: 6 }}
            >
              <Text style={s.caption}>{day.count}</Text>
              <View
                style={{
                  height: Math.max(4, Math.min(72, day.count * 8)),
                  width: "100%",
                  borderRadius: 6,
                  backgroundColor: day.count ? C.blue : C.border,
                }}
              />
              <Text style={s.caption}>{day.date.slice(-2)}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("missions")}
        </Text>
        {info.missions.map((mission, i) => (
          <View key={i} style={{ gap: 8, paddingVertical: 8 }}>
            <Text style={s.body}>
              {t(
                (
                  [
                    "missionAnswers",
                    "missionCorrect",
                    "missionArticle",
                  ] as const
                )[i],
              )}{" "}
              · {mission.done}/{mission.target}
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel={t(
                (
                  [
                    "missionAnswers",
                    "missionCorrect",
                    "missionArticle",
                  ] as const
                )[i],
              )}
              accessibilityValue={{
                min: 0,
                max: mission.target,
                now: mission.done,
              }}
              style={{
                height: 6,
                borderRadius: 3,
                backgroundColor: C.border,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: 6,
                  width: `${(mission.done / mission.target) * 100}%`,
                  backgroundColor: C.blue,
                }}
              />
            </View>
          </View>
        ))}
      </Card>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("badges")}
        </Text>
        {badgeIds.map((id, i) => {
          const earned = info.earned.includes(id);
          return (
            <View
              key={id}
              style={{
                flexDirection: "row",
                gap: 12,
                alignItems: "center",
                paddingVertical: 8,
              }}
            >
              <View style={s.iconBox}>
                <Icon
                  name={earned ? "ribbon-outline" : "lock-closed-outline"}
                  color={earned ? C.blue : C.muted}
                />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.h2}>
                  {t(
                    (
                      [
                        "badgeFirst",
                        "badgeTen",
                        "badgeHundred",
                        "badgeSeven",
                        "badgeArticle",
                      ] as const
                    )[i],
                  )}
                </Text>
                <Text style={s.body}>{t(earned ? "earned" : "notEarned")}</Text>
              </View>
            </View>
          );
        })}
      </Card>
    </>
  );
}
