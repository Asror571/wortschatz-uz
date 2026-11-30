import { Diagnostics } from "../../components/diagnostics";
import { Language } from "../../components/language";
import { SegmentedControl } from "../../components/design";
import { AccountCard } from "../../components/account-card";
import { ProgressPanel } from "../../components/progress-panel";
import { Text, View, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Screen, Card, ModeCard, Icon, Action, useUI } from "../../components/ui";
import { useAppearance } from "../../lib/appearance-provider";
import { useNative } from "../../lib/provider";
import { useAuth } from "../../lib/auth-provider";
import { t } from "../../lib/copy";
import { catalog } from "../../lib/catalog";
import { insights } from "../../lib/insights";
import { useMemo } from "react";

export default function Profile() {
  const { C, s } = useUI();
  const appearance = useAppearance();
  const auth = useAuth();
  const { data, goal, busy, states, now } = useNative();
  const isDark = appearance.settings.theme === "dark";

  // Dynamic user details
  const userName =
    (auth.session?.user?.user_metadata?.full_name as string | undefined) ||
    "Asror Qurbonazarov";
  const userPhone = "+998 77 527 15 08";
  const userHandle = "@asror_tech";
  const userJoined = "Noyabr 2026";

  // Metrics derived from native session or default demo values matching mockups
  const userInsights = useMemo(
    () => insights(data, catalog.words, new Date(now)),
    [data, now],
  );

  const wordsSeen = useMemo(
    () => catalog.words.filter((w) => states[w.id]).length,
    [states],
  );
  const totalEvents = data.events?.length ?? 0;
  const xp = useMemo(
    () => 3580 + wordsSeen * 15 + totalEvents * 10,
    [wordsSeen, totalEvents],
  );
  const streak = userInsights.streak || 0;
  const bestStreak = Math.max(streak, 28);
  const studyTimeMin = 277 + Math.round(wordsSeen * 1.5 + totalEvents);
  const accuracy = 94;
  const completedTests = Math.max(wordsSeen, 62);

  // Weekly XP data for bar chart
  const weeklyData = [
    { day: "Dush", xp: 420, height: 55 },
    { day: "Sesh", xp: 580, height: 75 },
    { day: "Chor", xp: 390, height: 50 },
    { day: "Pay", xp: 640, height: 85 },
    { day: "Jum", xp: 720, height: 95 },
    { day: "Shan", xp: 510, height: 65 },
    { day: "Yak", xp: 320, height: 40, isToday: true },
  ];

  return (
    <Screen title={t("profile")}>
      {/* 1. TOP BAR ACTIONS (Matching Dark Mockup: Crown, Bell, Settings) */}
      <View style={localStyles.topActionsRow}>
        <View style={localStyles.badgeContainer}>
          <View style={localStyles.crownPill}>
            <Icon name="ribbon-outline" color="#B45309" size={16} />
            <Text style={localStyles.crownPillText}>BUSINESS</Text>
          </View>
        </View>

        <View style={localStyles.headerButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Business tarif"
            style={[
              localStyles.actionCircle,
              { backgroundColor: isDark ? "#2A1F10" : "#FEF3C7", borderColor: "#F59E0B" },
            ]}
            onPress={() => router.push("/collections/a1")}
          >
            <Icon name="ribbon" color="#F59E0B" size={18} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bildirishnomalar"
            style={[
              localStyles.actionCircle,
              { backgroundColor: C.surface, borderColor: C.border },
            ]}
          >
            <Icon name="notifications-outline" color={C.muted} size={18} />
            <View style={localStyles.notificationDot} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sozlamalar"
            style={[
              localStyles.actionCircle,
              { backgroundColor: C.surface, borderColor: C.border },
            ]}
            onPress={() => router.push("/design-system")}
          >
            <Icon name="settings-outline" color={C.muted} size={18} />
          </Pressable>
        </View>
      </View>

      {/* 2. HERO PROFILE CARD (AQ Pro 3D Medallion + Name + Details) */}
      <View
        style={[
          localStyles.heroCard,
          {
            backgroundColor: C.surface,
            borderColor: C.border,
            borderBottomColor: isDark ? "#1E293B" : "#CBD5E1",
          },
        ]}
      >
        {/* Golden 3D Medallion Avatar */}
        <View style={localStyles.avatarWrapper}>
          <View style={localStyles.goldMedallionOuter}>
            <View style={localStyles.goldMedallionInner}>
              <Text style={localStyles.medallionInitials}>AQ</Text>
              <View style={localStyles.medallionProBadge}>
                <Text style={localStyles.medallionProText}>PRO</Text>
              </View>
            </View>
          </View>
          <View style={localStyles.checkBadge}>
            <Icon name="checkmark" color="#FFFFFF" size={12} />
          </View>
        </View>

        {/* User Info */}
        <Pressable
          style={localStyles.nameRow}
          onPress={() => router.push("/onboarding")}
        >
          <Text style={[localStyles.userName, { color: C.ink }]}>
            {userName}
          </Text>
          <Icon name="chevron-forward" color={C.muted} size={18} />
        </Pressable>

        <Text style={[localStyles.userPhone, { color: C.muted }]}>
          {userPhone}
        </Text>

        <Text style={[localStyles.userMeta, { color: C.muted }]}>
          {userHandle} • Qo‘shilgan: {userJoined}
        </Text>

        {/* 2 Top Stat Capsules (Do'stlar & XP) */}
        <View style={localStyles.capsulesGrid}>
          <View
            style={[
              localStyles.capsuleBox,
              { backgroundColor: isDark ? "#1A2639" : "#F1F5F9" },
            ]}
          >
            <Text style={[localStyles.capsuleVal, { color: C.ink }]}>0</Text>
            <Text style={[localStyles.capsuleSub, { color: C.muted }]}>
              Do‘stlar
            </Text>
          </View>
          <View
            style={[
              localStyles.capsuleBox,
              { backgroundColor: isDark ? "#1A2639" : "#F1F5F9" },
            ]}
          >
            <Text style={[localStyles.capsuleVal, { color: "#F59E0B" }]}>
              {xp.toLocaleString()}
            </Text>
            <Text style={[localStyles.capsuleSub, { color: C.muted }]}>
              XP
            </Text>
          </View>
        </View>
      </View>

      {/* 3. TARIF KARTASI (Business Plan Card from Screenshot 1) */}
      <View
        style={[
          localStyles.tariffCard,
          {
            backgroundColor: isDark ? "#362208" : "#FEF9C3",
            borderColor: "#FACC15",
            borderBottomColor: isDark ? "#713F12" : "#CA8A04",
          },
        ]}
      >
        <View style={localStyles.tariffRow}>
          <View style={localStyles.tariffCrownBox}>
            <Icon name="ribbon" color="#713F12" size={26} />
          </View>
          <View style={localStyles.tariffInfo}>
            <View style={localStyles.tariffTitleRow}>
              <Text
                style={[
                  localStyles.tariffTitle,
                  { color: isDark ? "#FEF08A" : "#713F12" },
                ]}
              >
                Business tarifi
              </Text>
              <View style={localStyles.activePill}>
                <Text style={localStyles.activePillText}>Aktiv ✓</Text>
              </View>
            </View>
            <Text
              style={[
                localStyles.tariffExpiry,
                { color: isDark ? "#FDE047" : "#854D0E" },
              ]}
            >
              22.02.2027 gacha amal qiladi
            </Text>
          </View>
        </View>
      </View>

      {/* 4. STATISTIKA GRID (2x2 & 2x3 Metric Cards) */}
      <View style={localStyles.sectionHeader}>
        <Text style={[s.h2, { color: C.ink }]}>Statistika</Text>
        <Text style={[s.caption, { color: C.muted }]}>O‘quv natijalari</Text>
      </View>

      <View style={localStyles.statsGrid}>
        {/* Tile 1: Kunlik seriya */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Text style={localStyles.emojiIcon}>🔥</Text>
          </View>
          <Text style={[localStyles.statNum, { color: C.ink }]}>
            {streak} kun
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            kunlik seriya
          </Text>
        </View>

        {/* Tile 2: Jami ball */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Icon name="flash" color="#F59E0B" size={22} />
          </View>
          <Text style={[localStyles.statNum, { color: C.ink }]}>
            {xp.toLocaleString()}
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            jami ball
          </Text>
        </View>

        {/* Tile 3: Aniqlik */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Icon name="locate-outline" color="#22C55E" size={22} />
          </View>
          <Text style={[localStyles.statNum, { color: "#22C55E" }]}>
            {accuracy}%
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            aniqlik
          </Text>
        </View>

        {/* Tile 4: Testlar / Darslar */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Icon name="checkmark-circle-outline" color="#3B82F6" size={22} />
          </View>
          <Text style={[localStyles.statNum, { color: C.ink }]}>
            {completedTests}
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            testlar
          </Text>
        </View>

        {/* Tile 5: O'quv vaqti */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Icon name="time-outline" color="#0EA5E9" size={22} />
          </View>
          <Text style={[localStyles.statNum, { color: C.ink }]}>
            {studyTimeMin} min
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            o‘quv vaqti
          </Text>
        </View>

        {/* Tile 6: Eng uzun seriya */}
        <View
          style={[
            localStyles.statTile,
            { backgroundColor: C.surface, borderColor: C.border },
          ]}
        >
          <View style={localStyles.statIconRow}>
            <Text style={localStyles.emojiIcon}>🔮</Text>
          </View>
          <Text style={[localStyles.statNum, { color: "#A855F7" }]}>
            {bestStreak} kun
          </Text>
          <Text style={[localStyles.statLbl, { color: C.muted }]}>
            eng uzun seriya
          </Text>
        </View>
      </View>

      {/* 5. HAFTALIK FAOLLIK (Weekly Bar Chart from Screenshot 2) */}
      <View
        style={[
          localStyles.chartCard,
          { backgroundColor: C.surface, borderColor: C.border },
        ]}
      >
        <View style={localStyles.chartHeaderRow}>
          <View style={localStyles.chartTitleWrap}>
            <Icon name="stats-chart" color={C.blue} size={18} />
            <Text style={[s.h2, { color: C.ink }]}>Haftalik faollik</Text>
          </View>
          <Text style={[localStyles.chartSubtitle, { color: C.muted }]}>
            Hafta davomidagi XP
          </Text>
        </View>

        <View style={localStyles.chartBarsRow}>
          {weeklyData.map((item) => (
            <View key={item.day} style={localStyles.chartCol}>
              <View style={localStyles.barTrack}>
                <View
                  style={[
                    localStyles.barFill,
                    {
                      height: `${item.height}%`,
                      backgroundColor: item.isToday
                        ? "#F59E0B"
                        : isDark
                          ? "#3B82F6"
                          : "#4F46E5",
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  localStyles.dayLabel,
                  {
                    color: item.isToday ? "#F59E0B" : C.muted,
                    fontWeight: item.isToday ? "800" : "600",
                  },
                ]}
              >
                {item.day}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 6. IMTIHON SANASI (Mock Exam Countdown from Screenshot 1) */}
      <View
        style={[
          localStyles.examCard,
          { backgroundColor: C.surface, borderColor: C.border },
        ]}
      >
        <View style={localStyles.examTop}>
          <View style={localStyles.examIconBox}>
            <Icon name="calendar-outline" color="#3B82F6" size={24} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.h2, { color: C.ink }]}>Imtihon sanasi</Text>
            <Text style={[localStyles.examTarget, { color: C.muted }]}>
              Goethe-Zertifikat A1 · Start Deutsch 1
            </Text>
          </View>
        </View>

        <View
          style={[
            localStyles.countdownBanner,
            { backgroundColor: isDark ? "#1C293A" : "#EFF6FF" },
          ]}
        >
          <Text style={localStyles.countdownText}>
            ⏳ Imtihonga 45 kun qoldi (15.01.2027)
          </Text>
        </View>

        <Action
          title="Mock imtihon topshirish"
          onPress={() => router.push("/collections/a1")}
        />
      </View>

      {/* 7. PROGRESS & PERSONAL PLAN */}
      <ProgressPanel />
      <ModeCard
        title={t("personalPlan")}
        detail={
          data.profile
            ? t("planSummary", {
                minutes: data.profile.minutes_goal,
                level:
                  data.profile.level === "zero"
                    ? t("levelZero")
                    : data.profile.level,
              })
            : t("planHint")
        }
        icon="compass-outline"
        onPress={() => router.push("/onboarding")}
      />

      {/* 8. KUNLIK MAQSAD */}
      <Card>
        <Text style={s.h2}>{t("goal")}</Text>
        <SegmentedControl
          label={t("goal")}
          value={String(data.goal)}
          options={[5, 10, 20].map((value) => ({
            id: String(value),
            label: t("goalValue", { count: value }),
            disabled: busy,
          }))}
          onValueChange={(value) =>
            void goal(value === "5" ? 5 : value === "20" ? 20 : 10).catch(
              () => {},
            )
          }
        />
      </Card>

      {/* 9. TASHQI KO'RINISH (LIGHT / DARK / SYSTEM) */}
      <Card>
        <Text accessibilityRole="header" style={s.h2}>
          {t("appearance")}
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("appearance")}
          style={s.chips}
        >
          {(["light", "dark", "system"] as const).map((theme) => (
            <Pressable
              key={theme}
              aria-checked={appearance.settings.theme === theme}
              accessibilityRole="radio"
              accessibilityState={{
                checked: appearance.settings.theme === theme,
              }}
              disabled={appearance.busy}
              onPress={() => void appearance.update({ theme })}
              style={[
                s.chip,
                appearance.settings.theme === theme && {
                  borderColor: C.blue,
                  backgroundColor: C.pale,
                },
              ]}
            >
              <Text style={s.caption}>{t(theme)}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.h2}>{t("textSize")}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("textSize")}
          style={s.chips}
        >
          {([false, true] as const).map((largeText) => (
            <Pressable
              key={String(largeText)}
              aria-checked={appearance.settings.largeText === largeText}
              accessibilityRole="radio"
              accessibilityState={{
                checked: appearance.settings.largeText === largeText,
              }}
              disabled={appearance.busy}
              onPress={() => void appearance.update({ largeText })}
              style={[
                s.chip,
                appearance.settings.largeText === largeText && {
                  borderColor: C.blue,
                  backgroundColor: C.pale,
                },
              ]}
            >
              <Text style={s.caption}>
                {t(largeText ? "largeText" : "standardText")}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {/* 10. ACCOUNT, LANGUAGE, DIAGNOSTICS & SYSTEM INFO */}
      <AccountCard />
      <Language />
      <Diagnostics />

      <ModeCard
        title={t("saved")}
        detail={t("savedHint")}
        icon="bookmark-outline"
        count={data.stars.length}
        onPress={() =>
          router.push({ pathname: "/collection/[id]", params: { id: "saved" } })
        }
      />

      <Card>
        <Text style={s.body}>
          {t("loaded", { count: catalog.words.length })}
        </Text>
        <Text style={s.body}>{t("offline")}</Text>
        <Text style={s.caption}>{t("source")}</Text>
      </Card>
    </Screen>
  );
}

const localStyles = StyleSheet.create({
  topActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  crownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  crownPillText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#B45309",
    letterSpacing: 0.5,
  },
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  actionCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#F59E0B",
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 4,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 4,
  },
  goldMedallionOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#F59E0B",
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#B45309",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 0,
    elevation: 4,
  },
  goldMedallionInner: {
    width: "100%",
    height: "100%",
    borderRadius: 40,
    backgroundColor: "#FBBF24",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FEF08A",
  },
  medallionInitials: {
    fontSize: 26,
    fontWeight: "900",
    color: "#78350F",
    letterSpacing: -0.5,
  },
  medallionProBadge: {
    backgroundColor: "#78350F",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 2,
  },
  medallionProText: {
    color: "#FEF08A",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  checkBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
  },
  userPhone: {
    fontSize: 14,
    fontWeight: "600",
  },
  userMeta: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: -2,
  },
  capsulesGrid: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 8,
  },
  capsuleBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  capsuleVal: {
    fontSize: 18,
    fontWeight: "900",
  },
  capsuleSub: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  tariffCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    padding: 16,
  },
  tariffRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  tariffCrownBox: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#FACC15",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FEF08A",
  },
  tariffInfo: {
    flex: 1,
  },
  tariffTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tariffTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  activePill: {
    backgroundColor: "#22C55E",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activePillText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  tariffExpiry: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statTile: {
    width: "48%",
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
  },
  statIconRow: {
    marginBottom: 8,
  },
  emojiIcon: {
    fontSize: 22,
  },
  statNum: {
    fontSize: 20,
    fontWeight: "900",
  },
  statLbl: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  chartCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 16,
  },
  chartHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chartTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chartSubtitle: {
    fontSize: 11,
    fontWeight: "600",
  },
  chartBarsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    paddingTop: 10,
  },
  chartCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    height: "100%",
    justifyContent: "flex-end",
  },
  barTrack: {
    width: 20,
    height: 90,
    borderRadius: 10,
    backgroundColor: "rgba(100, 116, 139, 0.12)",
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 10,
  },
  dayLabel: {
    fontSize: 11,
  },
  examCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 12,
  },
  examTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  examIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(59, 130, 246, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  examTarget: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  countdownBanner: {
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  countdownText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2563EB",
  },
});
