import { useState } from "react";
import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen, Card, Action, WordRow, Picture, useUI } from "../../components/ui";
import { catalog, wordsFor, pictureWords } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { t } from "../../lib/copy";
import { derive } from "../../lib/core";
export default function Collection() {
  const { s } = useUI();
  const params = useLocalSearchParams<{ id: string }>(),
    id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data, states, start, busy } = useNative();
  const [limit, setLimit] = useState(30);
  const article = id === "der" || id === "die" || id === "das";
  const displayStates = article
    ? derive(data.events, catalog.words, "article")
    : states;
  const category = catalog.categories.find((c) => c.id === id);
  const words = article
    ? catalog.words.filter(
        (w) => w.article === id && w.pos === "noun" && !w.pl_only,
      )
    : id === "pictured"
      ? pictureWords
      : id === "new"
      ? catalog.words.filter((w) => !states[w.id])
      : id === "mistakes"
        ? catalog.words.filter((w) => (states[w.id]?.lapses ?? 0) > 0)
        : id === "saved"
          ? catalog.words.filter((w) => data.stars.includes(w.id))
          : wordsFor(id);
  const title =
    category?.title_uz ??
    (article
      ? id.toUpperCase()
      : t(
          id === "pictured"
            ? "pictureCollection"
            : id === "new"
            ? "new"
            : id === "mistakes"
              ? "mistakes"
              : id === "saved"
                ? "saved"
                : "collection",
        ));
  async function begin() {
    await start(words, title, article ? "article" : "study", id === "mistakes");
    router.push("/session");
  }
  return (
    <Screen title={title} back>
      <Card>
        <Text style={s.title}>{t("words", { count: words.length })}</Text>
        {id === "pictured" ? <Text style={s.body}>{t("pictureCollectionHint")}</Text> : null}
        <Text style={s.body}>
          {t("seen", {
            count: words.filter((w) => displayStates[w.id]).length,
          })}
        </Text>
        {words.length ? (
          <Action
            title={t("five")}
            disabled={busy}
            onPress={() => void begin().catch(() => {})}
          />
        ) : (
          <Text style={s.body}>{t("emptyHint")}</Text>
        )}
      </Card>
      <Text style={s.h2}>{t("collectionWords")}</Text>
      <Card>
        {words.slice(0, limit).map((w) => (
          id === "pictured" ? <Card key={w.id}><Picture word={w} /><WordRow word={w} /></Card> : <WordRow key={w.id} word={w} />
        ))}
        {words.length > limit ? (
          <Action
            title={t("pageMore")}
            secondary
            onPress={() => setLimit(limit + 30)}
          />
        ) : null}
      </Card>
    </Screen>
  );
}
