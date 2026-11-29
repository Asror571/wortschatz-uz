import { Text, View } from "react-native";
import { router } from "expo-router";
import {
  Screen,
  Card,
  Action,
  ModeCard,
  Icon,
  WordRow,
  useUI,
} from "../../components/ui";
import { useNative } from "../../lib/provider";
import { catalog } from "../../lib/catalog";
import { t } from "../../lib/copy";
export default function Review() {
  const { s } = useUI();
  const { states, now, start, busy, data } = useNative();
  const due = catalog.words
    .filter((w) => states[w.id] && Date.parse(states[w.id].due_at) <= now)
    .sort(
      (a, b) =>
        Date.parse(states[a.id].due_at) - Date.parse(states[b.id].due_at),
    );
  const active = data.draft && data.draft.stage !== "done";
  async function begin() {
    await start(due, t("review"));
    router.push("/session");
  }
  return (
    <Screen title={t("review")}>
      <Text style={s.body}>{t("reviewHint")}</Text>
      {active ? (
        <Action
          secondary
          title={t("continue")}
          onPress={() => router.push("/session")}
        />
      ) : null}
      <Card>
        <View style={s.iconBox}>
          <Icon
            name={due.length ? "repeat-outline" : "checkmark-circle-outline"}
          />
        </View>
        <Text accessibilityRole="header" style={s.title}>
          {t(due.length ? "reviewDue" : "reviewEmpty", { count: due.length })}
        </Text>
        <Text style={s.body}>
          {t(due.length ? "reviewDoneHint" : "reviewEmptyDetail")}
        </Text>
        {due.length ? (
          <Action
            title={t("reviewStart")}
            disabled={busy || !!active}
            onPress={() => void begin().catch(() => {})}
          />
        ) : (
          <Action
            title={t("continueStudy")}
            onPress={() => router.push("/study")}
          />
        )}
      </Card>
      {due.length ? (
        <Card>
          {due.slice(0, 10).map((w) => (
            <WordRow key={w.id} word={w} />
          ))}
        </Card>
      ) : null}
      <ModeCard
        title={t("mistakes")}
        detail={t("mistakesHint")}
        icon="refresh-outline"
        count={
          catalog.words.filter((w) => (states[w.id]?.lapses ?? 0) > 0).length
        }
        onPress={() =>
          router.push({
            pathname: "/collection/[id]",
            params: { id: "mistakes" },
          })
        }
      />
      <ModeCard
        title={t("saved")}
        detail={t("savedHint")}
        icon="bookmark-outline"
        count={data.stars.length}
        onPress={() =>
          router.push({ pathname: "/collection/[id]", params: { id: "saved" } })
        }
      />
    </Screen>
  );
}
