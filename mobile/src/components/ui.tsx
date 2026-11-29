import { nativeTrack } from "../lib/monitoring";
import {
  Button as DesignButton,
  Card as DesignCard,
  ProgressRing as DesignProgressRing,
  Skeleton as DesignSkeleton,
  font,
} from "./design";
import { design } from "../shared/design/tokens";
import { visualFor } from "../shared/learning/visuals";
import React, { useEffect, useMemo } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { useAppearance } from "../lib/appearance-provider";
import type { Colors } from "../lib/appearance";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Image,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useIsFocused } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { t, useAppLocale } from "../lib/copy";
import { useNative } from "../lib/provider";
import type { Word } from "../shared/learning/schema";
export type IconName = React.ComponentProps<typeof Ionicons>["name"];
export function Icon({
  name,
  color,
  size = 24,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  const { C } = useUI();
  return (
    <Ionicons
      name={name}
      color={color ?? C.blue}
      size={size}
      accessible={false}
      aria-hidden={true}
    />
  );
}
export function Screen({
  children,
  title,
  back = false,
  scroll = true,
}: {
  children: React.ReactNode;
  title?: string;
  back?: boolean;
  scroll?: boolean;
}) {
  const { s } = useUI();
  const { ready, error, reload } = useNative();
  const focused = useIsFocused();
  useEffect(() => {
    if (focused) nativeTrack("page_view");
  }, [focused]);
  const appearance = useAppearance();
  const body = (
    <View style={[s.content, !scroll && { flex: 1 }]}>
      {title ? (
        <View style={s.top}>
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("back")}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
              style={s.iconButton}
            >
              <Icon name="arrow-back" />
            </Pressable>
          ) : null}
          <Text accessibilityRole="header" style={s.title}>
            {title}
          </Text>
        </View>
      ) : null}
      <View style={s.pilot}>
        <View style={s.dot} />
        <Text style={s.pilotText}>{t("pilot")}</Text>
      </View>
      {!ready || !appearance.ready ? (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={t("loading")}
          style={s.card}
        >
          {!error && !appearance.error ? (
            <View accessible={false} style={{ gap: 16 }}>
              {[60, 100, 80].map((width) => (
                <DesignSkeleton key={width} style={{ width: `${width}%` }} />
              ))}
            </View>
          ) : null}
          <Text style={s.body}>
            {t(error || appearance.error ? "saveError" : "loading")}
          </Text>
          {error || appearance.error ? (
            <Action
              title={t("retry")}
              onPress={() => {
                void reload();
                void appearance.reload();
              }}
            />
          ) : null}
        </View>
      ) : (
        <>
          {error || appearance.error ? (
            <View accessibilityRole="alert" style={s.card}>
              <Text style={s.body}>
                {t(appearance.error ? "appearanceError" : "storageError")}
              </Text>
            </View>
          ) : null}
          {children}
        </>
      )}
    </View>
  );
  return (
    <SafeAreaView
      aria-hidden={!focused}
      accessibilityElementsHidden={!focused}
      importantForAccessibility={focused ? "auto" : "no-hide-descendants"}
      style={s.screen}
      edges={["top", "left", "right"]}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}
export function Action({
  title,
  onPress,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <DesignButton
      label={title}
      onPress={onPress}
      variant={secondary ? "secondary" : "primary"}
      disabled={disabled}
    />
  );
}
export function Card({
  children,
  style,
  testID,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <DesignCard testID={testID} style={style}>
      {children}
    </DesignCard>
  );
}
export function ModeCard({
  title,
  detail,
  icon,
  count,
  progress,
  tag,
  onPress,
}: {
  title: string;
  detail: string;
  icon: IconName;
  count?: number;
  progress?: { value: number; total: number };
  tag?: string;
  onPress: () => void;
}) {
  const { s } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.card, s.mode, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={s.iconBox}>
        <Icon name={icon} />
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={s.h2}>{title}</Text>
        {tag ? <Text style={s.caption}>{tag}</Text> : null}
        <Text style={s.body}>{detail}</Text>
        {count !== undefined ? (
          <Text style={s.caption}>{t("words", { count })}</Text>
        ) : null}
      </View>
      {progress ? (
        <ProgressRing
          value={progress.value}
          total={progress.total}
          label={t("mastery", { count: progress.value, total: progress.total })}
        />
      ) : (
        <Icon name="chevron-forward" size={20} />
      )}
    </Pressable>
  );
}
export function German({
  word,
  large = false,
}: {
  word: Word;
  large?: boolean;
}) {
  const { C, s } = useUI();
  const a = word.article;
  return (
    <Text style={large ? s.word : s.wordSmall}>
      {a ? (
        <Text
          style={{
            color: C[a],
          }}
        >
          {a === "der" ? "■" : a === "die" ? "▲" : "●"} {a}{" "}
        </Text>
      ) : null}
      {word.lemma}
    </Text>
  );
}
const images: Record<string, ImageSourcePropType> = {
  apple: require("../../assets/vocabulary/apple.webp"),
  bed: require("../../assets/vocabulary/bed.webp"),
  book: require("../../assets/vocabulary/book.webp"),
  bread: require("../../assets/vocabulary/bread.webp"),
  bus: require("../../assets/vocabulary/bus.webp"),
  cat: require("../../assets/vocabulary/cat.webp"),
  chair: require("../../assets/vocabulary/chair.webp"),
  dog: require("../../assets/vocabulary/dog.webp"),
  key: require("../../assets/vocabulary/key.webp"),
  phone: require("../../assets/vocabulary/phone.webp"),
  plane: require("../../assets/vocabulary/plane.webp"),
  sofa: require("../../assets/vocabulary/sofa.webp"),
  sun: require("../../assets/vocabulary/sun.webp"),
  table: require("../../assets/vocabulary/table.webp"),
  tree: require("../../assets/vocabulary/tree.webp"),
};
export function Picture({ word }: { word: Word }) {
  const { s } = useUI();
  const path = visualFor(word);
  const key = path?.split("/").pop()?.replace(".png", "");
  return key && images[key] ? (
    <Image
      source={images[key]}
      accessibilityLabel={word.translation_uz}
      style={s.picture}
      resizeMode="contain"
    />
  ) : null;
}
export function WordRow({ word }: { word: Word }) {
  const { s } = useUI();
  const { data, star, busy } = useNative();
  const saved = data.stars.includes(word.id);
  return (
    <View style={s.row}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: "/word/[id]", params: { id: word.id } })
        }
        style={{ flex: 1, gap: 6, paddingVertical: 12 }}
      >
        <German word={word} />
        <Text style={s.body}>{word.translation_uz}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(saved ? "unsaveWord" : "saveWord")}
        disabled={busy}
        onPress={() => void star(word.id).catch(() => {})}
        style={s.iconButton}
      >
        <Icon name={saved ? "bookmark" : "bookmark-outline"} />
      </Pressable>
    </View>
  );
}
const createStyles = (C: Colors, scale: number) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: C.bg },
    content: {
      padding: 20,
      gap: design.space[4],
      width: "100%",
      maxWidth: 720,
      alignSelf: "center",
    },
    top: { flexDirection: "row", alignItems: "center", gap: 12 },
    title: {
      fontFamily: font.bold,
      fontSize: 28 * scale,
      fontWeight: "800",
      color: C.ink,
      flex: 1,
      lineHeight: 35 * scale,
    },
    h2: {
      fontFamily: font.bold,
      fontSize: design.type.title * scale,
      fontWeight: "700",
      color: C.ink,
      lineHeight: 25 * scale,
    },
    body: {
      fontFamily: font.regular,
      fontSize: 16 * scale,
      color: C.muted,
      lineHeight: 24 * scale,
    },
    caption: {
      fontFamily: font.semibold,
      fontSize: 14 * scale,
      fontWeight: "600",
      color: C.blue,
      lineHeight: 20 * scale,
    },
    card: {
      borderRadius: design.radius.card,
      padding: 20,
      backgroundColor: C.surface,
      borderWidth: 1,
      borderColor: C.border,
      gap: 12,
    },
    mode: { flexDirection: "row", alignItems: "center", gap: 14 },
    iconBox: {
      width: 50,
      height: 50,
      borderRadius: design.radius.control,
      backgroundColor: C.pale,
      alignItems: "center",
      justifyContent: "center",
    },
    iconButton: {
      minWidth: 48,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: design.radius.card,
    },
    action: {
      minHeight: design.target,
      borderRadius: 18,
      backgroundColor: C.blue,
      alignItems: "center",
      justifyContent: "center",
      padding: 14,
    },
    secondary: { backgroundColor: C.pale },
    actionText: {
      fontFamily: font.bold,
      color: C.onBlue,
      fontSize: 16 * scale,
      fontWeight: "700",
      textAlign: "center",
      lineHeight: 23 * scale,
    },
    pilot: { flexDirection: "row", alignItems: "center", gap: 8 },
    pilotText: {
      fontFamily: font.semibold,
      fontSize: 12 * scale,
      fontWeight: "600",
      color: C.notice,
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#A27B2C" },
    row: {
      flexDirection: "row",
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: C.border,
      alignItems: "center",
    },
    word: {
      fontFamily: font.bold,
      fontSize: design.type.display * scale,
      lineHeight: 43 * scale,
      fontWeight: "800",
      color: C.ink,
      textAlign: "center",
    },
    wordSmall: {
      fontFamily: font.bold,
      fontSize: design.type.title * scale,
      lineHeight: 26 * scale,
      fontWeight: "700",
      color: C.ink,
    },
    picture: { width: "100%", height: 160 },
    input: {
      fontFamily: font.regular,
      minHeight: design.target,
      borderWidth: 1,
      borderColor: C.controlBorder,
      borderRadius: design.radius.control,
      paddingHorizontal: 16,
      fontSize: 16 * scale,
      color: C.ink,
      backgroundColor: C.surface,
    },
    chip: {
      minHeight: 46,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: C.border,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 16,
      backgroundColor: C.surface,
    },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  });

export function useUI() {
  useAppLocale();
  const { colors: C, settings } = useAppearance();
  const s = useMemo(
    () => createStyles(C, settings.largeText ? 1.2 : 1),
    [C, settings.largeText],
  );
  return { C, s };
}
export function ProgressRing({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  return <DesignProgressRing value={value} total={total} label={label} />;
}
export function Companion() {
  const { C } = useUI();
  return (
    <View
      accessible={false}
      style={{
        width: 64,
        height: 64,
        borderRadius: design.radius.card,
        backgroundColor: C.pale,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Path
          d="M8 13 Q8 8 13 8 H35 Q40 8 40 13 V35 Q40 40 35 40 H13 Q8 40 8 35Z"
          fill={C.blue}
        />
        <Circle cx={18} cy={22} r={2.5} fill={C.onBlue} />
        <Circle cx={30} cy={22} r={2.5} fill={C.onBlue} />
        <Path
          d="M18 29 Q24 35 30 29"
          fill="none"
          stroke={C.onBlue}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Path d="M24 9 V16" stroke={C.onBlue} strokeWidth={2} />
      </Svg>
    </View>
  );
}
