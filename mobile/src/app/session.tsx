import {
  useMemo,
  useState,
  useRef,
  useCallback,
  type ComponentRef,
} from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Modal,
  BackHandler,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  Screen,
  Card,
  German,
  Picture,
  Action,
  Icon,
  useUI,
} from "../components/ui";
import { ProgressBar } from "../components/design";
import { FlashRecall } from "../components/flash-recall";
import { useAppearance } from "../lib/appearance-provider";
import { useNative } from "../lib/provider";
import { wordById, catalog } from "../lib/catalog";
import { modeFor } from "../lib/core";
import { german, options, shuffled } from "../shared/learning/exercises";
import { t } from "../lib/copy";
export default function Session() {
  const { C, s } = useUI();
  const { reduceMotion } = useAppearance();
  const { data, ready, next, submit, repair, busy, start } = useNative();
  const d = data.draft,
    [exit, setExit] = useState(false);
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        setExit(true);
        return true;
      });
      return () => sub.remove();
    }, []),
  );
  const word = d && wordById.get(d.queue[0]);
  const preview = d && wordById.get(d.preview[0]);
  const [answer, setAnswer] = useState("");
  const [assisted, setAssisted] = useState(false);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const mode = d ? modeFor(d) : "typing";
  const choices = useMemo(
    () => (word ? shuffled(options(word, catalog.words, mode)) : []),
    [word, mode],
  );
  const letters = useMemo(
    () => (word ? shuffled(Array.from(german(word))) : []),
    [word],
  );
  async function advance() {
    await next();
    setAnswer("");
    setAssisted(false);
  }
  const correct = d ? Object.values(d.results).filter(Boolean).length : 0;
  return (
    <Screen scroll title={t("session")}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ gap: 18 }}
      >
        {!ready ? null : !d ? (
          <Action title={t("back")} onPress={() => router.replace("/study")} />
        ) : (
          <>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("close")}
                onPress={() => setExit(true)}
                style={s.iconButton}
              >
                <Icon name="close" />
              </Pressable>
              <Text style={s.caption}>
                {t(
                  d.stage === "preview"
                    ? "preview"
                    : d.stage === "done"
                      ? "summary"
                      : "recall",
                )}
              </Text>
              <Text style={s.caption}>
                {Object.keys(d.results).length} / {d.initial}
              </Text>
            </View>
            <ProgressBar
              value={Object.keys(d.results).length}
              total={d.initial}
              label={t("session")}
            />
            {d.practice ? <Text style={s.caption}>{t("practice")}</Text> : null}
            {d.stage === "done" ? (
              <Card>
                <View style={[s.iconBox, { alignSelf: "center" }]}>
                  <Icon name="checkmark" size={30} />
                </View>
                <Text
                  accessibilityRole="header"
                  style={[s.title, { textAlign: "center" }]}
                >
                  {t("done")}
                </Text>
                <Text style={[s.body, { textAlign: "center" }]}>
                  {t("result", {
                    correct,
                    total: Object.keys(d.results).length,
                  })}
                </Text>
                {!d.practice && d.kind === "study" ? (
                  <>
                    <Text style={s.body}>{t("recallRoundHint")}</Text>
                    <Action
                      title={t("recallRoundStart")}
                      disabled={busy}
                      onPress={() =>
                        void start(
                          catalog.words.filter((w) =>
                            Object.hasOwn(d.results, w.id),
                          ),
                          t("recallRound"),
                          "study",
                          true,
                          "typing",
                        )
                          .then(() => {
                            setAnswer("");
                            setAssisted(false);
                          })
                          .catch(() => {})
                      }
                    />
                  </>
                ) : null}
                {Object.values(d.results).some((v) => !v) ? (
                  <Action
                    title={t("repair")}
                    disabled={busy}
                    onPress={() =>
                      void repair()
                        .then(() => setAnswer(""))
                        .catch(() => {})
                    }
                  />
                ) : null}
                <Action
                  title={t("close")}
                  onPress={() => router.replace("/")}
                  secondary
                />
              </Card>
            ) : d.stage === "preview" && preview ? (
              <Card testID="native-preview">
                <Text style={s.body}>{t("previewHint")}</Text>
                <German word={preview} large />
                <Picture word={preview} />
                <Text style={[s.h2, { textAlign: "center", fontSize: 23 }]}>
                  {preview.translation_uz}
                </Text>
                {preview.plural ? (
                  <Text style={s.caption}>
                    {t(preview.plural_notation ? "pluralSymbol" : "plural")}:{" "}
                    {preview.plural}
                  </Text>
                ) : null}
                <Action
                  title={t(d.preview.length > 1 ? "next" : "ready")}
                  onPress={() => void advance().catch(() => {})}
                  disabled={busy}
                />
              </Card>
            ) : word && d.stage === "exercise" && mode === "flashcard" ? (
              <FlashRecall
                key={word.id}
                word={word}
                busy={busy}
                onRate={(rating) => void submit(rating).catch(() => {})}
              />
            ) : word && d.stage === "feedback" && d.feedback ? (
              <Card>
                <Text
                  accessibilityRole="header"
                  style={[
                    s.title,
                    { color: d.feedback.correct ? C.green : C.red },
                  ]}
                >
                  {t(d.feedback.correct ? "correct" : "incorrect")}
                </Text>
                {assisted ||
                data.events.some(
                  (e) =>
                    e.session_id === d.id &&
                    e.word_id === word.id &&
                    e.assisted,
                ) ? (
                  <Text style={s.body}>{t("assistedNote")}</Text>
                ) : null}
                <Text style={s.body}>{t("expected")}</Text>
                <German word={word} large />
                <Text style={s.body}>{word.translation_uz}</Text>
                <Action
                  title={t("next")}
                  disabled={busy}
                  onPress={() => void advance().catch(() => {})}
                />
              </Card>
            ) : word ? (
              <Card testID="native-exercise">
                <Text style={s.caption}>
                  {t(
                    d.kind === "article"
                      ? "chooseArticle"
                      : mode === "multiple_choice_de_uz"
                        ? "chooseMeaning"
                        : mode === "multiple_choice_uz_de"
                          ? "chooseGerman"
                          : "answer",
                  )}
                </Text>
                {d.kind === "article" || mode === "multiple_choice_de_uz" ? (
                  d.kind === "article" ? (
                    <Text style={s.word}>{word.lemma}</Text>
                  ) : (
                    <German word={word} large />
                  )
                ) : (
                  <Text style={[s.h2, { fontSize: 24, lineHeight: 33 }]}>
                    {word.translation_uz}
                  </Text>
                )}
                {d.results[word.id] !== undefined ? (
                  <Text style={s.caption}>{t("repairNote")}</Text>
                ) : null}
                {d.kind === "article" ? (
                  (["der", "die", "das"] as const).map((a, i) => (
                    <Action
                      key={a}
                      title={`${["■", "▲", "●"][i]} ${a}`}
                      secondary
                      disabled={busy}
                      onPress={() => void submit(a).catch(() => {})}
                    />
                  ))
                ) : mode === "multiple_choice_de_uz" ||
                  mode === "multiple_choice_uz_de" ? (
                  choices.map((value) => (
                    <Action
                      key={value}
                      title={value}
                      secondary
                      disabled={busy}
                      onPress={() => void submit(value).catch(() => {})}
                    />
                  ))
                ) : (
                  <>
                    <Text style={s.body}>{t("answerHint")}</Text>
                    <TextInput
                      placeholderTextColor={C.muted}
                      ref={input}
                      accessibilityLabel={t("answer")}
                      style={s.input}
                      value={answer}
                      onChangeText={setAnswer}
                      selection={selection}
                      onSelectionChange={(e) =>
                        setSelection(e.nativeEvent.selection)
                      }
                      autoCorrect={false}
                      autoCapitalize="none"
                      editable={!busy}
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        if (answer.trim())
                          void submit(answer, assisted).catch(() => {});
                      }}
                    />
                    {!assisted ? (
                      <Action
                        secondary
                        title={t("letterHelp")}
                        disabled={busy}
                        onPress={() => setAssisted(true)}
                      />
                    ) : null}
                    {assisted ? (
                      <View accessibilityLabel={t("letters")} style={s.chips}>
                        {letters.map((char, i) => (
                          <Pressable
                            accessibilityRole="button"
                            key={i}
                            accessibilityLabel={
                              char === " " ? t("space") : char
                            }
                            disabled={busy}
                            onPress={() => {
                              setAssisted(true);
                              const start = Math.min(
                                  selection.start,
                                  answer.length,
                                ),
                                end = Math.min(selection.end, answer.length);
                              setAnswer(
                                answer.slice(0, start) +
                                  char +
                                  answer.slice(end),
                              );
                              setSelection({
                                start: start + char.length,
                                end: start + char.length,
                              });
                              input.current?.focus();
                            }}
                            style={s.chip}
                          >
                            <Text style={s.h2}>
                              {char === " " ? "␣" : char}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                    <Action
                      title={t("check")}
                      disabled={busy || !answer.trim()}
                      onPress={() =>
                        void submit(answer, assisted).catch(() => {})
                      }
                    />
                  </>
                )}
              </Card>
            ) : null}
          </>
        )}
        <Modal
          visible={exit}
          transparent
          animationType={reduceMotion ? "none" : "fade"}
          onRequestClose={() => setExit(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "#172D4477",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <Card>
              <Text style={s.h2}>{t("exitTitle")}</Text>
              <Text style={s.body}>{t("exitDetail")}</Text>
              <Action title={t("keep")} onPress={() => setExit(false)} />
              <Action
                title={t("close")}
                secondary
                onPress={() => {
                  setExit(false);
                  if (router.canGoBack()) router.back();
                  else router.replace("/");
                }}
              />
            </Card>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </Screen>
  );
}
