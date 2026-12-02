import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  Screen,
  Card,
  German,
  Picture,
  Action,
  Icon,
  useUI,
} from "../../components/ui";
import { wordById } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { t } from "../../lib/copy";
import { playWordAudio } from "../../lib/word-audio";
export default function WordDetail() {
  const { s } = useUI();
  const { id } = useLocalSearchParams<{ id: string }>();
  const word = wordById.get(id);
  const { data, star, busy, start, states } = useNative();
  const state = word ? states[word.id] : undefined;
  async function recall() {
    if (!word) return;
    await start([word], t("flashRecall"), "study", false, "flashcard");
    router.push("/session");
  }
  return (
    <Screen title={t("wordDetail")} back>
      {word ? (
        <Card>
          <German word={word} large />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Talaffuzni tinglash"
              onPress={() => void playWordAudio(word)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#EFECFC",
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 14,
              }}
            >
              <Icon name="volume-high-outline" color="#6654C9" size={18} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#6654C9" }}>
                Tinglash
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sekin tinglash"
              onPress={() => void playWordAudio(word, { slow: true })}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#F6F6FA",
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 14,
              }}
            >
              <Icon name="speedometer-outline" color="#686B7D" size={18} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#686B7D" }}>
                Sekin
              </Text>
            </Pressable>
          </View>
          {word.plural ? (
            <Text style={[s.body, { textAlign: "center" }]}>
              {t(word.plural_notation ? "pluralSymbol" : "plural")}:{" "}
              {word.plural}
            </Text>
          ) : null}
          {word.sg_only ? (
            <Text style={s.body}>{t("singularOnly")}</Text>
          ) : null}
          {word.pl_only ? <Text style={s.body}>{t("pluralOnly")}</Text> : null}
          {word.plural_notation ? (
            <Text style={s.body}>{t("pluralHelp")}</Text>
          ) : null}
          <Text style={s.caption}>
            {t(word.pos)} · {word.level}
          </Text>
          {word.separable ? <Text style={s.body}>{t("separable")}</Text> : null}
          {word.verb_forms ? (
            <Text style={s.body}>{word.verb_forms}</Text>
          ) : null}
          <Picture word={word} />
          <Text
            style={[
              s.h2,
              { textAlign: "center", fontSize: 23, lineHeight: 32 },
            ]}
          >
            {word.translation_uz}
          </Text>
          {word.example_de ? (
            <Text style={s.body}>{word.example_de}</Text>
          ) : null}
          <Text style={s.h2}>{t("learningStatus")}</Text>
          <Text style={s.body}>
            {t(
              !state
                ? "statusNew"
                : state.mastered
                  ? "statusMastered"
                  : "statusLearning",
            )}
          </Text>
          {state ? (
            <Text style={s.body}>
              {t("dueDate", {
                date: new Intl.DateTimeFormat("uz-UZ", {
                  timeZone: "Asia/Tashkent",
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }).format(new Date(state.due_at)),
              })}
            </Text>
          ) : null}
          <Action
            title={t("flashRecall")}
            disabled={busy}
            onPress={() => void recall().catch(() => {})}
          />
          <Action
            title={t(data.stars.includes(word.id) ? "unsaveWord" : "saveWord")}
            disabled={busy}
            secondary
            onPress={() => void star(word.id).catch(() => {})}
          />
          {word.example_uz ? (
            <Text style={s.body}>{word.example_uz}</Text>
          ) : null}
          <Text style={s.caption}>{t("source")}</Text>
        </Card>
      ) : (
        <Text style={s.body}>{t("notFound")}</Text>
      )}
    </Screen>
  );
}
