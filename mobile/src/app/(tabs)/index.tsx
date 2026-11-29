import { View, Text } from "react-native";
import { router } from "expo-router";
import {
  Screen,
  Card,
  Action,
  ModeCard,
  Icon,
  Companion,
  ProgressRing,
  useUI,
} from "../../components/ui";
import { useNative } from "../../lib/provider";
import { catalog } from "../../lib/catalog";
import { t } from "../../lib/copy";
import { insights } from "../../lib/insights";
import { todayNewData } from "../../lib/core";
import { visualFor } from "../../shared/learning/visuals";
import { VisualRecallCard } from "../../components/visual-recall-card";
export default function Home() {
  const { C, s } = useUI();
  const { data, states, start, busy, now } = useNative();
  const streak = insights(data, catalog.words, new Date(now)).streak;
  const done = todayNewData(data, new Date(now));
  const active = data.draft && data.draft.stage !== "done";
  const due = catalog.words.filter(
    (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
  ).length;
  const pictured =
    catalog.words.find((word) => visualFor(word) && !states[word.id]) ??
    catalog.words.find((word) => visualFor(word));
  async function begin() {
    if (!active && !data.profile) {
      router.push("/onboarding");
      return;
    }
    if (!active) await start(catalog.words, t("session"));
    router.push("/session");
  }
  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={s.h2}>{t("brand")}</Text>
        <Companion />
      </View>
      <Text
        accessibilityRole="header"
        style={[s.title, { fontSize: 35, lineHeight: 43 }]}
      >
        {t("welcome")}
      </Text>
      <Text style={s.body}>{t("welcomeDetail")}</Text>
      <Card
        style={{
          backgroundColor: C.hero,
          borderColor: C.hero,
          padding: 24,
          gap: 18,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name="sunny-outline" color="#fff" />
          <Text style={[s.caption, { color: C.onHero }]}>
            {t("todayLesson")}
          </Text>
        </View>
        <Text style={[s.title, { color: C.onHero, fontSize: 29 }]}>
          {t(active ? "continue" : "five")}
        </Text>
        <Text style={[s.body, { color: C.onHeroMuted }]}>
          {active
            ? t("resume", { count: data.draft?.queue.length ?? 0 })
            : t("dailyCount", { count: done, goal: data.goal })}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            backgroundColor: C.surface,
            padding: 16,
            borderRadius: 24,
          }}
        >
          <ProgressRing
            value={done}
            total={data.goal}
            label={t("screenDailyTitle")}
          />
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={s.body}>{t("screenDailyTitle")}</Text>
            <Text style={s.caption}>
              {t("screenStreak", { count: streak })}
            </Text>
          </View>
        </View>
        <Action
          title={t(active ? "continue" : "start")}
          onPress={() => void begin().catch(() => {})}
          disabled={busy}
          secondary
        />
      </Card>
      <ModeCard
        title={t("screenReviewTitle")}
        detail={
          due ? t("screenReviewDetail", { count: due }) : t("screenReviewEmpty")
        }
        icon="repeat-outline"
        count={due}
        onPress={() => router.push("/review")}
      />
      <ModeCard
        title={t("screenChallengeTitle")}
        detail={t("screenChallengeDetail")}
        icon="sparkles-outline"
        onPress={() => router.push("/game/quiz")}
      />
      {pictured ? <VisualRecallCard key={pictured.id} word={pictured} /> : null}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1 }}>
          <Icon name="checkmark-circle-outline" />
          <Text style={s.h2}>{Object.keys(states).length}</Text>
          <Text style={s.body}>{t("statsSeen")}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Icon name="repeat-outline" />
          <Text style={s.h2}>{due}</Text>
          <Text style={s.body}>{t("statsDue")}</Text>
        </Card>
      </View>
      <Text style={s.h2}>{t("mode")}</Text>
      <ModeCard
        title={t("categories")}
        detail={t("categoryHint")}
        icon="grid-outline"
        onPress={() => router.push("/study")}
      />
      <ModeCard
        title={t("mistakes")}
        detail={t("mistakesHint")}
        icon="repeat-outline"
        onPress={() =>
          router.push({
            pathname: "/collection/[id]",
            params: { id: "mistakes" },
          })
        }
      />
      <Text style={[s.caption, { color: C.muted }]}>{t("local")}</Text>
    </Screen>
  );
}
