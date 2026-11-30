import { useMemo, useState } from "react";
import { FlatList, TextInput, View, Text } from "react-native";
import { router } from "expo-router";
import { Screen, ModeCard, WordRow, Card, useUI } from "../../components/ui";
import { catalog } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { t } from "../../lib/copy";
export default function Library() {
  const { C, s } = useUI();
  const [q, setQ] = useState("");
  const { states } = useNative();
  const words = useMemo(
    () =>
      catalog.words.filter((w) =>
        `${w.lemma} ${w.article ?? ""} ${w.translation_uz}`
          .toLocaleLowerCase()
          .includes(q.toLocaleLowerCase()),
      ),
    [q],
  );
  return (
    <Screen title={t("library")} scroll={false}>
      <FlatList
        data={words}
        keyExtractor={(w) => w.id}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={5}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 16 }}>
            <ModeCard
              title={t("categories")}
              detail={t("categoryHint")}
              icon="grid-outline"
              onPress={() =>
                router.push({
                  pathname: "/collections/[kind]",
                  params: { kind: "categories" },
                })
              }
            />
            <ModeCard
              title={t("new")}
              detail={t("newHint")}
              icon="sparkles-outline"
              count={catalog.words.filter((w) => !states[w.id]).length}
              onPress={() =>
                router.push({
                  pathname: "/collection/[id]",
                  params: { id: "new" },
                })
              }
            />
            <ModeCard
              title={t("mistakes")}
              detail={t("mistakesHint")}
              icon="repeat-outline"
              count={catalog.words.filter((w) => states[w.id]?.lapses).length}
              onPress={() =>
                router.push({
                  pathname: "/collection/[id]",
                  params: { id: "mistakes" },
                })
              }
            />
            <TextInput
              placeholderTextColor={C.muted}
              accessibilityLabel={t("search")}
              value={q}
              onChangeText={setQ}
              placeholder={t("search")}
              style={s.input}
            />
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={s.h2}>{t("noResults")}</Text>
            <Text style={s.body}>{t("noResultsHint")}</Text>
          </Card>
        }
        renderItem={({ item }) => <WordRow word={item} />}
      />
    </Screen>
  );
}
