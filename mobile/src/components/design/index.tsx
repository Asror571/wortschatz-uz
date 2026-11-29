import { type ReactNode, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Modal as NativeModal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppearance } from "../../lib/appearance-provider";
import {
  design,
  progressFraction,
  type Article,
  type Choice,
} from "../../shared/design/tokens";

export const font = {
  regular: "UI-Regular",
  medium: "UI-Medium",
  semibold: "UI-SemiBold",
  bold: "UI-Bold",
};
export function useDesign() {
  const { colors, settings, reduceMotion } = useAppearance();
  const scale = settings.largeText ? 1.2 : 1;
  return {
    C: colors,
    reduceMotion,
    text: {
      fontFamily: font.regular,
      fontSize: design.type.body * scale,
      lineHeight: 24 * scale,
      color: colors.ink,
    },
    small: {
      fontFamily: font.regular,
      fontSize: design.type.small * scale,
      lineHeight: 21 * scale,
      color: colors.muted,
    },
    heading: {
      fontFamily: font.bold,
      fontSize: design.type.title * scale,
      lineHeight: 28 * scale,
      color: colors.ink,
    },
  };
}
export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  loading?: boolean;
}) {
  const { C, text } = useDesign();
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      aria-busy={loading}
      aria-disabled={inactive}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor:
            variant === "primary"
              ? C.blue
              : variant === "secondary"
                ? C.pale
                : "transparent",
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator
          accessible={false}
          importantForAccessibility="no"
          color={variant === "primary" ? C.onBlue : C.blue}
        />
      ) : null}
      <Text
        style={[
          text,
          {
            fontFamily: font.semibold,
            color: variant === "primary" ? C.onBlue : C.blue,
            textAlign: "center",
            flexShrink: 1,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Card({
  children,
  style,
  testID,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { C } = useDesign();
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        { backgroundColor: C.surface, borderColor: C.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Input({
  label,
  hint,
  error,
  style,
  ...props
}: ComponentProps<typeof TextInput> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const { C, text, small } = useDesign();
  return (
    <View style={styles.field}>
      <Text style={[small, { color: C.ink, fontFamily: font.semibold }]}>
        {label}
      </Text>
      <TextInput
        {...props}
        aria-invalid={!!error}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={C.muted}
        style={[
          styles.input,
          text,
          {
            backgroundColor: C.surface,
            borderColor: error ? C.red : C.controlBorder,
          },
          style,
        ]}
      />
      {hint ? <Text style={small}>{hint}</Text> : null}
      {error ? (
        <Text accessibilityRole="alert" style={[small, { color: C.red }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "success" | "danger" | "accent";
}) {
  const { C, small } = useDesign();
  const color =
    tone === "accent"
      ? C.onAccent
      : tone === "success"
        ? C.green
        : tone === "danger"
          ? C.red
          : C.ink;
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: tone === "accent" ? C.accent : C.surface,
          borderColor: tone === "neutral" ? C.border : color,
        },
      ]}
    >
      <Text style={[small, { color, fontFamily: font.semibold }]}>{label}</Text>
    </View>
  );
}
export function ArticleBadge({ article }: { article: Article }) {
  const { C, small } = useDesign();
  return (
    <View
      accessible
      accessibilityLabel={article}
      style={[
        styles.badge,
        { backgroundColor: C.surface, borderColor: C[article] },
      ]}
    >
      <Text style={[small, { color: C[article], fontFamily: font.bold }]}>
        {design.articles[article]} {article}
      </Text>
    </View>
  );
}
export function Avatar({
  label,
  initials,
}: {
  label: string;
  initials: string;
}) {
  const { C, text } = useDesign();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[styles.avatar, { backgroundColor: C.pale }]}
    >
      <Text style={[text, { color: C.blue, fontFamily: font.bold }]}>
        {initials.slice(0, 2)}
      </Text>
    </View>
  );
}
export function ProgressBar({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  const { C } = useDesign();
  const percent = Math.round(progressFraction(value, total) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      style={[styles.progress, { backgroundColor: C.skeleton }]}
    >
      <View
        style={{
          height: 8,
          borderRadius: 4,
          width: `${percent}%`,
          backgroundColor: C.blue,
        }}
      />
    </View>
  );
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
  const { C, small } = useDesign();
  const percent = Math.round(progressFraction(value, total) * 100),
    circumference = 2 * Math.PI * 33;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      style={styles.ring}
    >
      <Svg
        width={80}
        height={80}
        style={StyleSheet.absoluteFill}
        aria-hidden={true}
      >
        <Circle
          cx={40}
          cy={40}
          r={33}
          stroke={C.skeleton}
          strokeWidth={6}
          fill="none"
        />
        <Circle
          cx={40}
          cy={40}
          r={33}
          stroke={C.blue}
          strokeWidth={6}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - percent / 100)}
          transform="rotate(-90 40 40)"
          strokeLinecap="round"
        />
      </Svg>
      <Text style={[small, { fontFamily: font.bold, color: C.ink }]}>
        {percent}%
      </Text>
    </View>
  );
}
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { C } = useDesign();
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.skeleton, { backgroundColor: C.skeleton }, style]}
    />
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const { heading, small } = useDesign();
  return (
    <View style={styles.empty}>
      <Text accessibilityRole="header" style={heading}>
        {title}
      </Text>
      <Text style={small}>{description}</Text>
      {action}
    </View>
  );
}
export function ListItem({
  title,
  description,
  leading,
  trailing,
  onPress,
  disabled = false,
}: {
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { C, text, small } = useDesign();
  const content = (
    <>
      {leading}
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[text, { fontFamily: font.semibold }]}>{title}</Text>
        {description ? <Text style={small}>{description}</Text> : null}
      </View>
      {trailing}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={[
        styles.item,
        { borderBottomColor: C.border, opacity: disabled ? 0.5 : 1 },
      ]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={[styles.item, { borderBottomColor: C.border }]}>
      {content}
    </View>
  );
}
export function Toast({
  message,
  onDismiss,
  closeLabel,
}: {
  message: string | null;
  onDismiss?: () => void;
  closeLabel?: string;
}) {
  const { C, text } = useDesign();
  const insets = useSafeAreaInsets();
  return message ? (
    <View
      style={[styles.toastLayer, { bottom: Math.max(24, insets.bottom) }]}
    >
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.toast,
          { backgroundColor: C.surface, borderColor: C.border },
        ]}
      >
        <Text accessibilityRole="alert" style={[text, { flex: 1 }]}>
          {message}
        </Text>
        {onDismiss && closeLabel ? (
          <Button label={closeLabel} variant="ghost" onPress={onDismiss} />
        ) : null}
      </View>
    </View>
  ) : null;
}
export function SegmentedControl({
  options,
  value,
  onValueChange,
  label,
  tabs = false,
}: {
  options: readonly Choice[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  tabs?: boolean;
}) {
  const { C, small } = useDesign();
  const selected = options.some((item) => !item.disabled && item.id === value)
    ? value
    : options.find((item) => !item.disabled)?.id;
  return (
    <View
      accessibilityRole={tabs ? "tablist" : "radiogroup"}
      accessibilityLabel={label}
      style={[
        styles.selection,
        { backgroundColor: C.surface, borderColor: C.border },
      ]}
    >
      {options.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole={tabs ? "tab" : "radio"}
          aria-selected={tabs ? item.id === selected : undefined}
          aria-checked={tabs ? undefined : item.id === selected}
          accessibilityState={{
            selected: tabs ? item.id === selected : undefined,
            checked: tabs ? undefined : item.id === selected,
            disabled: item.disabled,
          }}
          disabled={item.disabled}
          onPress={() => onValueChange(item.id)}
          style={[
            styles.option,
            {
              backgroundColor: item.id === selected ? C.blue : "transparent",
              opacity: item.disabled ? 0.5 : 1,
            },
          ]}
        >
          <Text
            style={[
              small,
              {
                textAlign: "center",
                fontFamily: font.semibold,
                color: item.id === selected ? C.onBlue : C.muted,
              },
            ]}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Tabs({
  items,
  value,
  onValueChange,
  label,
}: {
  items: readonly (Choice & { content: ReactNode })[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
}) {
  const selected = items.some((item) => !item.disabled && item.id === value)
    ? value
    : items.find((item) => !item.disabled)?.id;
  return (
    <View style={styles.field}>
      <SegmentedControl
        options={items}
        value={selected ?? ""}
        onValueChange={onValueChange}
        label={label}
        tabs
      />
      {items.find((item) => item.id === selected)?.content}
    </View>
  );
}
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
  sheet = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  sheet?: boolean;
}) {
  const { C, reduceMotion, heading, small } = useDesign();
  const insets = useSafeAreaInsets();
  return (
    <NativeModal
      visible={open}
      accessibilityLabel={title}
      aria-label={title}
      transparent
      animationType={reduceMotion ? "none" : "fade"}
      onRequestClose={() => onOpenChange(false)}
    >
      <View
        style={[
          styles.overlay,
          {
            justifyContent: sheet ? "flex-end" : "center",
            paddingTop: Math.max(16, insets.top),
            paddingBottom: sheet ? 0 : Math.max(16, insets.bottom),
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          accessible={false}
          focusable={false}
          aria-hidden={true}
          onPress={() => onOpenChange(false)}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.modal,
            {
              backgroundColor: C.surface,
              borderColor: C.border,
              paddingBottom: Math.max(24, insets.bottom),
              borderBottomLeftRadius: sheet ? 0 : 24,
              borderBottomRightRadius: sheet ? 0 : 24,
            },
          ]}
        >
          <ScrollView contentContainerStyle={styles.field}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={[heading, { flex: 1 }]}>
                {title}
              </Text>
              <Button
                label={closeLabel}
                variant="ghost"
                onPress={() => onOpenChange(false)}
              />
            </View>
            {description ? <Text style={small}>{description}</Text> : null}
            {children}
          </ScrollView>
        </View>
      </View>
    </NativeModal>
  );
}
export function BottomSheet(props: Omit<Parameters<typeof Modal>[0], "sheet">) {
  return <Modal {...props} sheet />;
}

const styles = StyleSheet.create({
  button: {
    minHeight: design.target,
    borderRadius: design.radius.control,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  card: {
    borderRadius: design.radius.card,
    padding: 20,
    borderWidth: 1,
    gap: 12,
    boxShadow: "0 8px 28px rgba(15, 23, 42, 0.045)",
  },
  field: { gap: 8 },
  input: {
    minHeight: design.target,
    borderWidth: 1,
    borderRadius: design.radius.control,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: design.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: { height: 8, borderRadius: 4, overflow: "hidden" },
  ring: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  skeleton: { height: 20, borderRadius: 8 },
  empty: { gap: 12, paddingVertical: 24 },
  item: {
    minHeight: 56,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
  },
  toastLayer: {
    pointerEvents: "box-none",
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 60,
    alignItems: "center",
  },
  toast: {
    width: "100%",
    maxWidth: 520,
    padding: 12,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selection: {
    padding: 4,
    borderWidth: 1,
    borderRadius: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  option: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    padding: 8,
    borderRadius: 16,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(7,14,28,0.6)",
    paddingHorizontal: 16,
  },
  modal: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 520,
    maxHeight: "85%",
    alignSelf: "center",
  },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
});
