import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect } from "expo-router";
import { useAppearance } from "../lib/appearance-provider";
import { t } from "../lib/copy";
import {
  ArticleBadge,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  Input,
  ListItem,
  Modal,
  ProgressBar,
  ProgressRing,
  SegmentedControl,
  Skeleton,
  Tabs,
  Toast,
  useDesign,
} from "../components/design";
export default function DesignScreen() {
  return __DEV__ ? <Gallery /> : <Redirect href="/" />;
}
function Gallery() {
  const appearance = useAppearance(),
    { C, text, heading, small } = useDesign();
  const [tab, setTab] = useState("learn"),
    [modal, setModal] = useState(false),
    [sheet, setSheet] = useState(false),
    [message, setMessage] = useState<string | null>(null);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          gap: 20,
          maxWidth: 640,
          width: "100%",
          alignSelf: "center",
        }}
      >
        <Text accessibilityRole="header" style={heading}>
          {t("dsTitle")}
        </Text>
        <Text style={small}>{t("dsLocalOnly")}</Text>
        <SegmentedControl
          label={t("dsTheme")}
          options={[
            { id: "light", label: t("dsLight") },
            { id: "dark", label: t("dsDark") },
          ]}
          value={appearance.theme}
          onValueChange={(value) => {
            if (value === "light" || value === "dark")
              void appearance.update({ theme: value });
          }}
        />
        <Card>
          <Text accessibilityRole="header" style={heading}>
            {t("dsButtons")}
          </Text>
          <Button
            label={t("dsPrimary")}
            onPress={() => setMessage(t("dsToastMessage"))}
          />
          <Button
            label={t("dsSecondary")}
            variant="secondary"
            onPress={() => setMessage(t("dsToastMessage"))}
          />
          <Button
            label={t("dsGhost")}
            variant="ghost"
            onPress={() => setMessage(t("dsToastMessage"))}
          />
          <Button label={t("dsDisabled")} disabled onPress={() => {}} />
          <Button label={t("dsLoading")} loading onPress={() => {}} />
        </Card>
        <Card>
          <Text accessibilityRole="header" style={heading}>
            {t("dsInput")}
          </Text>
          <Input label={t("dsName")} hint={t("dsInputHint")} />
          <Input label={t("dsName")} error={t("dsInputError")} />
        </Card>
        <Card>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Avatar label={t("dsAvatar")} initials="W" />
            <Badge label={t("dsSuccess")} tone="success" />
            <Badge label={t("dsAccent")} tone="accent" />
            {(["der", "die", "das"] as const).map((article) => (
              <ArticleBadge key={article} article={article} />
            ))}
          </View>
          <Text style={text}>{t("dsGlyphs")}</Text>
        </Card>
        <Card>
          <Text accessibilityRole="header" style={heading}>
            {t("dsProgress")}
          </Text>
          <ProgressRing value={35} total={100} label={t("dsRing")} />
          <ProgressBar value={35} total={100} label={t("dsBar")} />
          <Skeleton />
        </Card>
        <Card>
          <Tabs
            label={t("dsTabs")}
            value={tab}
            onValueChange={setTab}
            items={[
              {
                id: "learn",
                label: t("dsLearn"),
                content: <Text style={text}>{t("dsLearnPanel")}</Text>,
              },
              {
                id: "review",
                label: t("dsReview"),
                content: <Text style={text}>{t("dsReviewPanel")}</Text>,
              },
            ]}
          />
        </Card>
        <Card>
          <EmptyState
            title={t("dsEmptyTitle")}
            description={t("dsEmptyDescription")}
          />
          <ListItem
            title={t("dsListTitle")}
            description={t("dsListDescription")}
            onPress={() => setSheet(true)}
          />
          <Button label={t("dsOpenModal")} onPress={() => setModal(true)} />
          <Button
            label={t("dsOpenSheet")}
            variant="secondary"
            onPress={() => setSheet(true)}
          />
        </Card>
      </ScrollView>
      <Toast
        message={message}
        closeLabel={t("dsClose")}
        onDismiss={() => setMessage(null)}
      />
      <Modal
        open={modal}
        onOpenChange={setModal}
        title={t("dsModalTitle")}
        closeLabel={t("dsClose")}
      >
        <Input label={t("dsName")} />
        <Button label={t("dsDone")} onPress={() => setModal(false)} />
      </Modal>
      <BottomSheet
        open={sheet}
        onOpenChange={setSheet}
        title={t("dsSheetTitle")}
        closeLabel={t("dsClose")}
      >
        <Button label={t("dsDone")} onPress={() => setSheet(false)} />
      </BottomSheet>
    </SafeAreaView>
  );
}
