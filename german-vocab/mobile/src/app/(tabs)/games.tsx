import { GameBest } from "../../components/game-best";
import { Text, View } from "react-native";
import { router } from "expo-router";
import {
  Screen,
  Card,
  Action,
  Icon,
  type IconName,
  useUI,
} from "../../components/ui";
import { catalog } from "../../lib/catalog";
import { t } from "../../lib/copy";
const games = [
  {
    key: "article",
    title: "screenArticle",
    detail: "screenArticleDetail",
    icon: "shapes-outline",
  },
  {
    key: "matching",
    title: "screenMatching",
    detail: "screenMatchingDetail",
    icon: "grid-outline",
  },
  {
    key: "listening",
    title: "screenListening",
    detail: "screenListeningDetail",
    icon: "headset-outline",
  },
  {
    key: "typing",
    title: "screenTyping",
    detail: "screenTypingDetail",
    icon: "create-outline",
  },
  {
    key: "quiz",
    title: "screenQuiz",
    detail: "screenQuizDetail",
    icon: "flash-outline",
  },
] as const;
export default function Games() {
  const { s } = useUI();
  return (
    <Screen title={t("games")}>
      <Text style={s.h2}>{t("screenGamesTitle")}</Text>
      <Text style={s.body}>{t("screenGamesDetail")}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        {games.map((game) => {
          const available =
            game.key !== "listening" &&
            (game.key === "article"
              ? catalog.words.some((w) => w.article && !w.pl_only)
              : catalog.words.length >=
                (game.key === "matching" ? 6 : game.key === "quiz" ? 4 : 1));
          return (
            <Card key={game.key} style={{ flexGrow: 1, flexBasis: 280 }}>
              <Icon name={game.icon as IconName} size={30} />
              <Text style={s.caption}>{t("screenLevel")}</Text>
              <Text style={s.h2}>{t(game.title)}</Text>
              <Text style={s.body}>{t(game.detail)}</Text>
              <GameBest mode={game.key} />
              <Action
                title={t("screenStart")}
                disabled={!available}
                onPress={() =>
                  game.key === "article"
                    ? router.push("/articles")
                    : router.push({
                        pathname: "/game/[mode]",
                        params: { mode: game.key },
                      })
                }
              />
              {!available ? (
                <Text style={s.caption}>
                  {t(
                    game.key === "listening"
                      ? "screenAudioPending"
                      : "screenNeedWords",
                  )}
                </Text>
              ) : null}
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
