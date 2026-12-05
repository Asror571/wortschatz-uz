"use client";

import React, { useState } from "react";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  BottomSheet,
  Chip,
  EmptyState,
  ErrorState,
  HexNode,
  Input,
  LockedItem,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  Modal,
  OfflineBanner,
  ProgressBar,
  SearchField,
  SegmentedControl,
  Skeleton,
  StreakChip,
  Textarea,
  ThemeSwitcher,
  Toast,
  TopBar,
  WordCard,
  XpChip,
} from "@/components/lummeo";
import type { ThemeMode } from "@/packages/ui-tokens";

export function LummeoShowcase() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [search, setSearch] = useState("");
  const [essay, setEssay] = useState("Ich lerne Deutsch jeden Tag mit Lummeo.");
  const [tab, setTab] = useState<"all" | "nouns" | "verbs">("all");
  const [saved, setSaved] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 pb-16">
      <TopBar
        title="Lummeo UI Kit"
        subtitle="Soft 3D komponentlar kutubxonasi"
        streak={7}
        xp={1240}
        rightSlot={<ThemeSwitcher value={theme} onChange={setTheme} />}
      />

      {/* Lumi Mascot Poses */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Lumi Maskot (5 holat)</h2>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          {(["wave", "cheer", "trophy", "think", "sleep"] as const).map((pose) => (
            <div key={pose} className="flex flex-col items-center gap-1">
              <LumiMascot pose={pose} size={84} />
              <span className="font-mono text-xs text-[var(--lm-ink-muted)]">{pose}</span>
            </div>
          ))}
        </div>
      </LummeoCard>

      {/* Buttons */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Tugmalar (Button)</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <LummeoButton variant="primary">Primary 3D</LummeoButton>
          <LummeoButton variant="secondary">Secondary</LummeoButton>
          <LummeoButton variant="amber">Amber CTA</LummeoButton>
          <LummeoButton variant="ghost">Ghost</LummeoButton>
          <LummeoButton variant="destructive">Destructive</LummeoButton>
          <LummeoButton variant="primary" loading>Yuklanmoqda</LummeoButton>
          <LummeoButton variant="primary" size="sm">Kichik</LummeoButton>
          <LummeoButton variant="primary" size="lg">Katta</LummeoButton>
        </div>
      </LummeoCard>

      {/* Articles, Chips, Badges */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Artikllar, Chiplar va Nishonlar</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ArticleChip article="der" size="lg" />
          <ArticleChip article="die" size="lg" />
          <ArticleChip article="das" size="lg" />
          <Chip selected>A1 daraja</Chip>
          <Chip>A2 daraja</Chip>
          <Badge tone="indigo">Yangi</Badge>
          <Badge tone="amber">Top 100</Badge>
          <Badge tone="success">Yodlandi</Badge>
          <Badge tone="danger">Qiyin</Badge>
          <StreakChip days={12} />
          <XpChip xp={2450} />
        </div>
      </LummeoCard>

      {/* Inputs */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Kiritish maydonlari</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Input label="Ismingiz" placeholder="Masalan: Asrorbek" hint="Profil sahifasida ko‘rinadi" />
          <Input label="Xato holati" error="Telefon raqami noto‘g‘ri formatda" defaultValue="+998" />
          <SearchField value={search} onChange={setSearch} shortcutHint="⌘K" />
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={[
              { value: "all", label: "Barchasi" },
              { value: "nouns", label: "Otlar" },
              { value: "verbs", label: "Fe’llar" },
            ]}
          />
          <div className="md:col-span-2">
            <Textarea
              label="Nemischa insho (Textarea + sanagich)"
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              maxChars={200}
            />
          </div>
        </div>
      </LummeoCard>

      {/* Progress & Answer Options */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Jarayon va Javob variantlari</h2>
        <div className="mt-4 flex flex-col gap-4">
          <ProgressBar value={68} variant="continuous" />
          <ProgressBar value={66} variant="segmented" segments={6} tone="success" />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <AnswerOption indexLabel="A" title="der Apfel" subtitle="Default holat" state="default" />
            <AnswerOption indexLabel="B" title="die Familie" subtitle="Tanlangan holat" state="selected" />
            <AnswerOption indexLabel="C" title="das Haus" subtitle="To‘g‘ri javob" state="correct" />
            <AnswerOption indexLabel="D" title="die Haus" subtitle="Noto‘g‘ri javob" state="wrong" />
            <AnswerOption indexLabel="E" title="der Tisch" subtitle="O‘chirilgan" state="disabled" />
          </div>
        </div>
      </LummeoCard>

      {/* WordCard & HexNodes */}
      <div className="grid gap-4 md:grid-cols-2">
        <WordCard
          article="der"
          lemma="Bahnhof"
          ipa="/ˈbaːnhoːf/"
          level="A1"
          pos="Ot"
          translationUz="vokzal, temiryo‘l bekati"
          exampleDe="Der Zug fährt gleich vom Bahnhof ab."
          saved={saved}
          onSpeak={() => {}}
          onToggleSave={() => setSaved((s) => !s)}
        />
        <LummeoCard className="flex flex-wrap items-center justify-around gap-4">
          <HexNode title="Alifbo" status="completed" />
          <HexNode title="Salomlashish" status="active" progress={60} />
          <HexNode title="Nazorat" status="milestone" />
          <HexNode title="Oilam" status="locked" />
        </LummeoCard>
      </div>

      {/* Overlays & System States */}
      <LummeoCard>
        <h2 className="font-display text-lg font-bold">Holatlar va Oynalar</h2>
        <div className="mt-4 flex flex-col gap-4">
          <OfflineBanner onRetry={() => {}} />
          <Toast tone="success" title="Dars yakunlandi!" description="+40 XP qo‘shildi." onDismiss={() => {}} />
          <LockedItem title="2-bo‘lim: Shahar va transport" />
          <div className="grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <EmptyState
              title="Hozircha saqlangan so‘z yo‘q"
              description="Lug‘atdan so‘zlarni yulduzcha bilan saqlang."
              actionLabel="Lug‘atga o‘tish"
              onAction={() => {}}
            />
            <ErrorState onRetry={() => {}} />
          </div>
          <div className="flex flex-wrap gap-3">
            <LummeoButton variant="secondary" onClick={() => setSheetOpen(true)}>
              BottomSheet ochish
            </LummeoButton>
            <LummeoButton variant="secondary" onClick={() => setModalOpen(true)}>
              Modal ochish
            </LummeoButton>
          </div>
        </div>
      </LummeoCard>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Darsni boshlash">
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Bu darsda 8 ta yangi nemis so‘zi va 3 ta interaktiv mashq bor.
        </p>
        <LummeoButton fullWidth className="mt-5" onClick={() => setSheetOpen(false)}>
          Boshlash
        </LummeoButton>
      </BottomSheet>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Darsdan chiqasizmi?"
        description="Hozirgi mashq natijalari saqlanmaydi."
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setModalOpen(false)}>
              Davom etish
            </LummeoButton>
            <LummeoButton variant="destructive" onClick={() => setModalOpen(false)}>
              Chiqish
            </LummeoButton>
          </>
        }
      />
    </div>
  );
}

export const AllComponents = () => <LummeoShowcase />;
