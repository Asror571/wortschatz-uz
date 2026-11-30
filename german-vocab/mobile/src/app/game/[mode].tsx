import AsyncStorage from "@react-native-async-storage/async-storage";
import { readRecords, recordKey, saveBest } from "../../shared/games/records";
import { useNative } from "../../lib/provider";
import { useState, useEffect } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen, Card, Action, German, useUI } from "../../components/ui";
import { Input, ProgressBar } from "../../components/design";
import { catalog } from "../../lib/catalog";
import { t } from "../../lib/copy";
import {
  shuffled,
  options,
  german,
  matchingSet,
} from "../../shared/learning/exercises";
import { checkTyping } from "../../shared/typing/check";
import type { Word } from "../../shared/learning/schema";
/** Short retrieval practice. It never mutates the learner's SRS or awards XP. */
export default function Game() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  return <GameRound key={mode} mode={mode} />;
}
function GameRound({ mode }: { mode: string }) {
  const { s } = useUI();
  const [deck, setDeck] = useState(() => {
    const pool = shuffled(catalog.words);
    return mode === "matching"
      ? pool[0]
        ? matchingSet(pool[0], pool)
        : []
      : pool
          .filter(
            (w) =>
              mode !== "quiz" ||
              options(w, pool, "multiple_choice_de_uz").length === 4,
          )
          .slice(0, 5);
  });
  const [index, setIndex] = useState(0),
    [mistakes, setMistakes] = useState<Word[]>([]),
    [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<string | null>(null),
    [solved, setSolved] = useState<string[]>([]);
  const [pairTries, setPairTries] = useState(0);
  const [right] = useState(() => shuffled(deck));
  const word = deck[index];
  function answer(value: string) {
    if (!word || feedback !== null) return;
    const ok =
      mode === "quiz"
        ? value === word.translation_uz
        : checkTyping(value, word, "lenient").correct;
    setFeedback(ok);
    if (ok) setCorrect((v) => v + 1);
    else setMistakes((v) => [...v, word]);
  }
  const complete = mode === "matching" ? solved.length === deck.length : !word;
  const { data } = useNative();
  const scope = data.cloud?.user_id ?? "guest";
  useEffect(() => {
    if (!complete || !deck.length) return;
    let active = true;
    const key = recordKey(scope);
    void AsyncStorage.getItem(key)
      .then((raw) => {
        if (active)
          return AsyncStorage.setItem(
            key,
            JSON.stringify(
              saveBest(readRecords(raw), mode, {
                correct: mode === "matching" ? solved.length : correct,
                total: mode === "matching" ? pairTries : deck.length,
              }),
            ),
          );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [complete, deck.length, correct, solved.length, pairTries, mode, scope]);
  const title = t(
    mode === "matching"
      ? "screenMatching"
      : mode === "quiz"
        ? "screenQuiz"
        : "screenTyping",
  );
  return (
    <Screen title={title} back>
      <Text style={s.caption}>{t("screenPracticeNote")}</Text>
      {!deck.length || !["matching", "typing", "quiz"].includes(mode) ? (
        <Card>
          <Text style={s.body}>{t("screenNeedWords")}</Text>
          <Action
            title={t("screenBack")}
            onPress={() => router.replace("/games")}
          />
        </Card>
      ) : complete ? (
        <Card>
          <Text style={s.title}>{t("screenSummary")}</Text>
          <Text style={s.h2}>
            {t("screenResult", {
              correct: mode === "matching" ? solved.length : correct,
              total: mode === "matching" ? pairTries : deck.length,
            })}
          </Text>
          {mistakes.map((w) => (
            <View key={w.id}>
              <German word={w} />
              <Text style={s.body}>{w.translation_uz}</Text>
            </View>
          ))}
          {mistakes.length ? (
            <Action
              title={t("screenRetryMistakes")}
              onPress={() => {
                setDeck(mistakes);
                setMistakes([]);
                setCorrect(0);
                setIndex(0);
                setFeedback(null);
              }}
            />
          ) : null}
          <Action
            title={t("screenBack")}
            secondary
            onPress={() => router.replace("/games")}
          />
        </Card>
      ) : (
        <>
          <ProgressBar
            value={mode === "matching" ? solved.length : index}
            total={deck.length}
            label={title}
          />
          {mode === "matching" ? (
            <>
              <Text style={s.body}>{t("screenMatchingDetail")}</Text>
              {feedback === false ? (
                <Text accessibilityRole="alert" style={s.body}>
                  {t("screenIncorrect")}
                </Text>
              ) : null}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1, gap: 12 }}>
                  {deck.map((w) => (
                    <Action
                      key={w.id}
                      title={german(w)}
                      disabled={solved.includes(w.id)}
                      secondary={selected !== w.id}
                      onPress={() => {
                        setSelected(w.id);
                        setFeedback(null);
                      }}
                    />
                  ))}
                </View>
                <View style={{ flex: 1, gap: 12 }}>
                  {right.map((w) => (
                    <Action
                      key={w.id}
                      title={w.translation_uz}
                      secondary
                      disabled={!selected || solved.includes(w.id)}
                      onPress={() => {
                        setPairTries((v) => v + 1);
                        if (selected === w.id) {
                          setSolved((v) => [...v, w.id]);
                          setFeedback(null);
                        } else setFeedback(false);
                        setSelected(null);
                      }}
                    />
                  ))}
                </View>
              </View>
            </>
          ) : (
            <Card>
              {mode === "quiz" ? (
                <View testID="game-prompt">
                  <German word={word} large />
                </View>
              ) : (
                <Text style={s.h2}>{word.translation_uz}</Text>
              )}
              {feedback !== null ? (
                <>
                  <Text accessibilityRole="alert" style={s.h2}>
                    {t(feedback ? "screenCorrect" : "screenIncorrect")}
                  </Text>
                  <German word={word} />
                  <Text style={s.body}>{word.translation_uz}</Text>
                  <Action
                    title={t("screenNext")}
                    onPress={() => {
                      setIndex((v) => v + 1);
                      setFeedback(null);
                    }}
                  />
                </>
              ) : (
                <Answer
                  key={word.id}
                  word={word}
                  quiz={mode === "quiz"}
                  onAnswer={answer}
                />
              )}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
function Answer({
  word,
  quiz,
  onAnswer,
}: {
  word: Word;
  quiz: boolean;
  onAnswer: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  const [choices] = useState(() =>
    shuffled(options(word, catalog.words, "multiple_choice_de_uz")),
  );
  return quiz ? (
    <>
      {choices.map((choice) => (
        <Action
          key={choice}
          title={choice}
          secondary
          onPress={() => onAnswer(choice)}
        />
      ))}
    </>
  ) : (
    <>
      <Input
        label={t("screenAnswer")}
        value={value}
        onChangeText={setValue}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={() => {
          if (value.trim()) onAnswer(value);
        }}
      />
      <Action
        title={t("screenCheck")}
        disabled={!value.trim()}
        onPress={() => onAnswer(value)}
      />
    </>
  );
}
