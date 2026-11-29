import { useState } from "react";
import { Text, TextInput } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen, ModeCard, useUI } from "../../components/ui";
import { catalog, wordsFor } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { t } from "../../lib/copy";
export default function Collections() {
  const { C, s } = useUI();
  const { states } = useNative();
  const { kind: param } = useLocalSearchParams<{ kind: string }>();
  const kind = param === "lessons" ? "lesson" : "topic";
  const [q, setQ] = useState("");
  const categories = catalog.categories.filter(
    (c) =>
      c.type === kind &&
      wordsFor(c.id).length &&
      c.title_uz.toLocaleLowerCase().includes(q.toLocaleLowerCase()),
  );
  return (
    <Screen back title={t(kind === "topic" ? "categories" : "lesson")}>
      <Text style={s.body}>{t("categoryHint")}</Text>
      <TextInput
        placeholderTextColor={C.muted}
        accessibilityLabel={t("search")}
        placeholder={t("search")}
        value={q}
        onChangeText={setQ}
        style={s.input}
      />
      {categories.map((c) => {
        const words = wordsFor(c.id);
        return (
          <ModeCard
            key={c.id}
            title={c.title_uz}
            detail={t("masteredCount", {
              count: words.filter((w) => states[w.id]?.mastered).length,
            })}
            count={words.length}
            progress={{
              value: words.filter((w) => states[w.id]?.mastered).length,
              total: words.length,
            }}
            tag={[...new Set(words.map((w) => w.level))].join(" · ")}
            icon={kind === "topic" ? "grid-outline" : "book-outline"}
            onPress={() =>
              router.push({
                pathname: "/collection/[id]",
                params: { id: c.id },
              })
            }
          />
        );
      })}
      {!categories.length ? <Text style={s.body}>{t("emptyHint")}</Text> : null}
    </Screen>
  );
}
