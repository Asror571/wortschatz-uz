import { Text } from "react-native";
import { router } from "expo-router";
import { Screen, ModeCard, useUI } from "../components/ui";
import { t } from "../lib/copy";
export default function ArticleCollections() {
  const { s } = useUI();
  return (
    <Screen title={t("articles")} back>
      <Text style={s.body}>{t("articlesHint")}</Text>
      {(["der", "die", "das"] as const).map((article, i) => (
        <ModeCard
          key={article}
          title={`${["■", "▲", "●"][i]} ${article.toUpperCase()}`}
          detail={t("articlesHint")}
          icon="shapes-outline"
          onPress={() =>
            router.push({
              pathname: "/collection/[id]",
              params: { id: article },
            })
          }
        />
      ))}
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
    </Screen>
  );
}
