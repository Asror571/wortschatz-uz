import { Text, View } from "react-native";
import { router } from "expo-router";
import { Screen, ModeCard, Card, Companion, useUI } from "../../components/ui";
import { catalog, pictureWords } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { derive } from "../../lib/core";
import { t } from "../../lib/copy";
export default function Study() {
  const { s } = useUI();
  const { states, data } = useNative();
  const articles = derive(data.events, catalog.words, "article");
  const pools = [
    catalog.words.filter((w) => catalog.links.some((l) => l.word_id === w.id)),
    catalog.words.filter((w) => w.lektion !== null),
    catalog.words.filter((w) => w.pos === "noun" && w.article && !w.pl_only),
  ];
  return (
    <Screen title={t("study")}>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <View style={{ flex: 1, gap: 8 }}>
          <Text accessibilityRole="header" style={s.title}>
            {t("hubTitle")}
          </Text>
          <Text style={s.body}>{t("hubDetail")}</Text>
        </View>
        <Companion />
      </View>
      <View testID="study-selectors" style={{ gap: 16 }}>
        {(["categories", "lesson", "articles"] as const).map((key, i) => {
          const pool = pools[i],
            progress = i === 2 ? articles : states;
          return (
            <ModeCard
              key={key}
              title={t(key)}
              detail={t(
                (["categoryHint", "lessonHint", "articlesHint"] as const)[i],
              )}
              icon={
                (["grid-outline", "book-outline", "shapes-outline"] as const)[i]
              }
              count={pool.length}
              progress={{
                value: pool.filter((w) => progress[w.id]?.mastered).length,
                total: pool.length,
              }}
              onPress={() =>
                i === 2
                  ? router.push("/articles")
                  : router.push({
                      pathname: "/collections/[kind]",
                      params: { kind: i === 0 ? "categories" : "lessons" },
                    })
              }
            />
          );
        })}
      </View>
      <ModeCard
        title={t("screenDictionary")}
        detail={t("screenDictionaryDetail")}
        icon="search-outline"
        onPress={() => router.push("/library")}
      />
      <ModeCard
        title={t("pictureCollection")}
        detail={t("pictureCollectionHint")}
        icon="images-outline"
        count={pictureWords.length}
        onPress={() =>
          router.push({
            pathname: "/collection/[id]",
            params: { id: "pictured" },
          })
        }
      />
      <ModeCard
        title={t("speakAi")}
        detail={t("speakAiDetail")}
        tag={t("speakSoon")}
        icon="sparkles-outline"
        onPress={() => router.push("/speak")}
      />
      <Card>
        <Text style={s.body}>{t("reviewDoneHint")}</Text>
      </Card>
    </Screen>
  );
}
