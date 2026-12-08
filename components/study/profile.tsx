"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Button } from "@/components/ui/button";
import { tashkentDay } from "@/lib/srs";
import {
  LEVELS,
  computeProfileStats,
  formatCompactNumber,
  userInitials,
  usernameSchema,
} from "@/lib/profile/metrics";
import { usePreferences } from "@/lib/preferences/store";
import {
  preferenceInputSchema,
  type Preferences,
} from "@/lib/preferences/schema";

type ServerProfile = {
  id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  level: (typeof LEVELS)[number];
  daily_goal: number;
  role: string;
  auth_provider: string;
  email: string | null;
  providers: string[];
  has_password: boolean;
  created_at: string;
  updated_at: string;
  test_attempts: Array<{ score: number; total_questions: number }>;
};

const HEATMAP_CLASSES = [
  "bg-[var(--track)]",
  "bg-[#E5E1FF] dark:bg-[#2B2552]",
  "bg-[#BBB3F5] dark:bg-[#493B94]",
  "bg-[var(--primary)]/80",
  "bg-[var(--primary)]",
] as const;

export function ProfileHome() {
  const t = useTranslations("Profile");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { catalog, status, states, now, events, daily, refresh } =
    useLearning();

  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const profileQuery = useQuery<{ profile: ServerProfile | null }>({
    queryKey: ["profile-me", catalog?.user?.id ?? "guest"],
    enabled: status === "ready" && Boolean(catalog?.user),
    queryFn: async ({ signal }) => {
      const res = await fetch("/api/profile", { signal });
      if (res.status === 401) return { profile: null };
      if (!res.ok) throw new Error("profile_fetch");
      return res.json();
    },
    retry: 1,
    staleTime: 30_000,
  });

  const profile = profileQuery.data?.profile ?? null;
  const isSignedIn = Boolean(catalog?.user);

  const activeDays = useMemo(
    () =>
      isSignedIn
        ? (catalog?.active_days ?? [])
        : events.map((e) => tashkentDay(new Date(e.created_at))),
    [isSignedIn, catalog?.active_days, events],
  );

  const xpQuery = useQuery<{
    totalXp: number;
    todayXp: number;
    dailyCap: number;
    capped: boolean;
  }>({
    queryKey: ["xp-summary", catalog?.user?.id ?? "guest"],
    enabled: status === "ready" && Boolean(catalog?.user),
    queryFn: async ({ signal }) => {
      const res = await fetch("/api/xp", { signal });
      if (!res.ok)
        return { totalXp: 0, todayXp: 0, dailyCap: 300, capped: false };
      return res.json();
    },
    staleTime: 20_000,
  });

  const stats = useMemo(
    () =>
      computeProfileStats({
        words: catalog?.words ?? [],
        states,
        activeDays,
        daily,
        testAttempts: profile?.test_attempts ?? [],
        serverTotalXp: isSignedIn ? (xpQuery.data?.totalXp ?? null) : null,
        now: new Date(now),
      }),
    [
      catalog?.words,
      states,
      activeDays,
      daily,
      profile?.test_attempts,
      isSignedIn,
      xpQuery.data?.totalXp,
      now,
    ],
  );

  const displayName =
    profile?.display_name || catalog?.user?.display_name || t("guestName");
  const level = profile?.level ?? "A1";
  const createdAt = profile?.created_at;
  const joinedLabel = createdAt
    ? new Intl.DateTimeFormat(
        locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "uz-UZ",
        {
          timeZone: "Asia/Tashkent",
          day: "2-digit",
          month: "short",
          year: "numeric",
        },
      ).format(new Date(createdAt))
    : null;

  // Avatar error fallback
  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarSrc = !avatarFailed ? profile?.avatar_url : null;

  // Preferences & settings
  const currentSettings = useMemo(
    () =>
      preferenceInputSchema.parse(
        catalog?.settings ?? {
          daily_goal: 20,
          session_length: 10,
          typing_mode: "lenient",
          theme: "light",
          effects: true,
          autoplay: true,
        },
      ),
    [catalog?.settings],
  );

  const [optimisticSettings, setOptimisticSettings] =
    useState<Preferences | null>(null);
  const settings = optimisticSettings ?? currentSettings;
  const [toast, setToast] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);
  const [hapticOn, setHapticOn] = useState(true);
  const [notifOn, setNotifOn] = useState(() =>
    typeof Notification !== "undefined"
      ? Notification.permission === "granted"
      : false,
  );
  const [notifDenied, setNotifDenied] = useState(() =>
    typeof Notification !== "undefined"
      ? Notification.permission === "denied"
      : false,
  );
  const [reminderTime, setReminderTime] = useState("20:00");

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  async function saveSettings(patch: Partial<Preferences>) {
    if (!online && isSignedIn) {
      setToast({ kind: "err", text: t("offlineNotice") });
      return;
    }
    const prev = settings;
    const next = { ...prev, ...patch };
    setOptimisticSettings(next);

    if (patch.theme) {
      const resolved =
        patch.theme === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : patch.theme;
      document.documentElement.dataset.theme = resolved;
      document.cookie = `wortschatz_theme=${resolved}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }

    try {
      if (isSignedIn) {
        const res = await fetch("/api/learn/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!res.ok) throw new Error("settings_save");
        await refresh();
      } else {
        usePreferences.getState().setGuest(next);
      }
      setOptimisticSettings(null);
      setToast({ kind: "ok", text: t("saveSuccess") });
    } catch {
      setOptimisticSettings(null);
      if (patch.theme) {
        document.documentElement.dataset.theme =
          prev.theme === "dark" ? "dark" : "light";
      }
      setToast({ kind: "err", text: t("saveError") });
    }
  }

  function switchLocale(nextLocale: string) {
    document.cookie = `wortschatz_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  async function toggleNotifications() {
    if (typeof Notification === "undefined") {
      setNotifOn((v) => !v);
      return;
    }
    if (Notification.permission === "denied") {
      setNotifDenied(true);
      setNotifOn(false);
      return;
    }
    if (!notifOn) {
      const perm = await Notification.requestPermission();
      setNotifDenied(perm === "denied");
      setNotifOn(perm === "granted");
    } else {
      setNotifOn(false);
    }
  }

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editLevel, setEditLevel] = useState<(typeof LEVELS)[number]>("A1");
  const [editGoal, setEditGoal] = useState(20);
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function openEdit() {
    setEditName(profile?.display_name || "");
    setEditUsername(profile?.username || "");
    setEditLevel(profile?.level || "A1");
    setEditGoal(profile?.daily_goal ?? 20);
    setUsernameStatus("idle");
    setEditing(true);
  }

  const isDirty =
    editing &&
    (editName.trim() !== (profile?.display_name || "") ||
      editUsername.trim().toLowerCase() !== (profile?.username || "") ||
      editLevel !== (profile?.level || "A1") ||
      editGoal !== (profile?.daily_goal ?? 20));

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (!editing) return;
    const cleaned = editUsername.trim().toLowerCase();
    if (
      !cleaned ||
      cleaned === (profile?.username || "") ||
      !usernameSchema.safeParse(cleaned).success
    ) {
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setUsernameStatus("checking");
      try {
        const res = await fetch(
          `/api/profile/username?username=${encodeURIComponent(cleaned)}`,
          { signal: ctrl.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          valid: boolean;
          available: boolean;
        };
        setUsernameStatus(
          !data.valid ? "invalid" : data.available ? "available" : "taken",
        );
      } catch {
        // Ignore abort
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [editing, editUsername, profile?.username]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!online) {
      setToast({ kind: "err", text: t("offlineNotice") });
      return;
    }
    if (usernameStatus === "taken" || usernameStatus === "invalid") return;

    setSavingProfile(true);
    try {
      const cleanedUsername = editUsername.trim().toLowerCase();
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: editName.trim(),
          username: cleanedUsername ? cleanedUsername : null,
          level: editLevel,
          daily_goal: editGoal,
          expected_updated_at: profile?.updated_at,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setToast({
          kind: "err",
          text:
            err.error === "usernameTaken" ? t("usernameTaken") : t("saveError"),
        });
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["profile-me"] });
      await refresh();
      setEditing(false);
      setToast({ kind: "ok", text: t("saveSuccess") });
    } catch {
      setToast({ kind: "err", text: t("saveError") });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarFile(file: File) {
    if (!online) {
      setToast({ kind: "err", text: t("offlineNotice") });
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setToast({ kind: "err", text: t("avatarErrorType") });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setToast({ kind: "err", text: t("avatarErrorSize") });
      return;
    }
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error("upload");
      setAvatarFailed(false);
      await queryClient.invalidateQueries({ queryKey: ["profile-me"] });
      setToast({ kind: "ok", text: t("saveSuccess") });
    } catch {
      setToast({ kind: "err", text: t("saveError") });
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function removeAvatar() {
    if (!online) return;
    setUploadingAvatar(true);
    try {
      const res = await fetch("/api/profile/avatar", { method: "DELETE" });
      if (!res.ok) throw new Error("delete");
      await queryClient.invalidateQueries({ queryKey: ["profile-me"] });
      setToast({ kind: "ok", text: t("saveSuccess") });
    } catch {
      setToast({ kind: "err", text: t("saveError") });
    } finally {
      setUploadingAvatar(false);
    }
  }

  // Account & Security dialogs
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [updatingSecurity, setUpdatingSecurity] = useState(false);

  async function performLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(
        () => undefined,
      );
      if (typeof window !== "undefined") {
        localStorage.clear();
        sessionStorage.clear();
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      }
      queryClient.clear();
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  async function updateAccountSecurity(e: React.FormEvent) {
    e.preventDefault();
    if (!online || (!newPassword && !newEmail)) return;
    setUpdatingSecurity(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(newPassword
            ? {
                current_password: currentPassword || undefined,
                new_password: newPassword,
              }
            : {}),
          ...(newEmail ? { email: newEmail.trim() } : {}),
        }),
      });
      if (!res.ok) throw new Error("account");
      setCurrentPassword("");
      setNewPassword("");
      setNewEmail("");
      setToast({ kind: "ok", text: t("saveSuccess") });
    } catch {
      setToast({ kind: "err", text: t("saveError") });
    } finally {
      setUpdatingSecurity(false);
    }
  }

  async function confirmDeleteAccount() {
    if (!online) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm_text: deleteConfirmText }),
      });
      if (!res.ok) throw new Error("delete");
      localStorage.clear();
      queryClient.clear();
      router.push("/login");
      router.refresh();
    } catch {
      setToast({ kind: "err", text: t("saveError") });
      setDeleting(false);
    }
  }

  if (status === "unavailable") {
    return (
      <Shell>
        <div className="mx-auto max-w-md rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--text)]">
            {t("loadError")}
          </p>
          <Button
            variant="primary3d"
            className="mt-4"
            onClick={() => void refresh()}
          >
            {t("retry")}
          </Button>
        </div>
      </Shell>
    );
  }

  if (status !== "ready" || (isSignedIn && profileQuery.isLoading)) {
    return (
      <Shell>
        <div className="space-y-6 pb-10" aria-busy="true">
          <div className="h-10 w-72 animate-pulse rounded-2xl bg-[var(--track)]" />
          <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_1fr]">
            <div className="space-y-6">
              <div className="h-56 animate-pulse rounded-[24px] bg-[var(--card)] border border-[var(--line)]" />
              <div className="h-48 animate-pulse rounded-[24px] bg-[var(--card)] border border-[var(--line)]" />
            </div>
            <div className="h-96 animate-pulse rounded-[24px] bg-[var(--card)] border border-[var(--line)]" />
          </div>
        </div>
      </Shell>
    );
  }

  if (isSignedIn && profileQuery.isError) {
    return (
      <Shell>
        <div className="mx-auto max-w-md rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--text)]">
            {t("loadError")}
          </p>
          <Button
            variant="primary3d"
            className="mt-4"
            onClick={() => profileQuery.refetch()}
          >
            {t("retry")}
          </Button>
        </div>
      </Shell>
    );
  }

  const isStaff =
    profile?.role === "admin" ||
    profile?.role === "editor" ||
    profile?.role === "reviewer" ||
    profile?.role === "super_admin";

  return (
    <Shell>
      <div className="space-y-6 pb-10">
        {!online && (
          <div
            role="status"
            className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--amber-soft)] px-4 py-3 text-xs font-bold text-[var(--amber-text)]"
          >
            {t("offlineNotice")}
          </div>
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
              toast.kind === "ok"
                ? "border-[var(--das)]/40 bg-[var(--das)]/10 text-[var(--text)]"
                : "border-[var(--die)]/40 bg-[var(--die)]/10 text-[var(--die)]"
            }`}
          >
            {toast.text}
          </div>
        )}

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("eyebrow")}</p>
        </div>

        {/* Figma 1:1 2-Column Layout */}
        <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_1fr]">
          {/* LEFT COLUMN */}
          <div className="space-y-6 min-w-0">
            {/* Profile Header & Stats Card */}
            <section className="surface p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-5">
                  <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-3xl bg-[var(--hero)] text-2xl font-black text-white">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        className="h-full w-full object-cover"
                        onError={() => setAvatarFailed(true)}
                      />
                    ) : (
                      <span>{userInitials(displayName)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl font-bold text-[var(--text)]">
                      {displayName}
                    </h2>
                    {profile?.username && (
                      <p className="truncate text-xs font-bold text-[var(--indigo)]">
                        @{profile.username}
                      </p>
                    )}
                    <p className="mt-1 truncate text-sm text-[var(--muted)]">
                      🌱 {t("levelLabel", { level })}
                      {joinedLabel
                        ? ` · ${t("joined", { date: joinedLabel })}`
                        : ""}
                    </p>
                  </div>
                </div>

                {isSignedIn && (
                  <Button
                    variant="outline"
                    disabled={!online}
                    onClick={openEdit}
                    className="min-h-11 shrink-0"
                  >
                    {t("editProfile")}
                  </Button>
                )}
              </div>

              {/* 5 Real Stat Tiles */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  [formatCompactNumber(stats.streak, locale), t("statsStreak")],
                  [
                    formatCompactNumber(stats.learnedWords, locale),
                    t("statsLearned"),
                  ],
                  [
                    formatCompactNumber(stats.todayReviews, locale),
                    t("statsToday"),
                  ],
                  [
                    stats.testCount > 0 ? `${stats.testAverage}%` : "—",
                    t("statsTestAvg"),
                  ],
                  [formatCompactNumber(stats.xp, locale), t("statsXp")],
                ].map(([val, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl bg-[var(--soft)] px-3 py-4 text-center"
                  >
                    <p className="text-xl font-black text-[var(--text)] tabular-nums">
                      {val}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{label}</p>
                  </div>
                ))}
              </div>

              {/* XP Level Progress Bar */}
              <div className="mt-5 rounded-2xl bg-[var(--soft)] p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--indigo)]">
                    Daraja {stats.levelInfo.level}
                  </span>
                  <span className="text-[var(--muted)] tabular-nums">
                    {formatCompactNumber(stats.levelInfo.remainingXp, locale)}{" "}
                    XP qoldi
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={stats.levelInfo.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--track)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all duration-500 motion-reduce:transition-none"
                    style={{ width: `${stats.levelInfo.percent}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Edit Profile Form */}
            {editing && isSignedIn && (
              <section className="surface p-6">
                <h2 className="text-base font-bold text-[var(--text)]">
                  {t("editProfile")}
                </h2>
                <form onSubmit={saveProfile} className="mt-4 space-y-4">
                  {/* Avatar controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleAvatarFile(f);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploadingAvatar || !online}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {t("avatarUpload")}
                    </Button>
                    {profile?.avatar_url && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={uploadingAvatar || !online}
                        onClick={removeAvatar}
                      >
                        {t("avatarRemove")}
                      </Button>
                    )}
                    <span className="text-xs text-[var(--muted)]">
                      {t("avatarHint")}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-xs font-bold text-[var(--text)]">
                      {t("displayName")}
                      <input
                        id="profile-display-name"
                        name="display_name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={50}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                      />
                    </label>

                    <label className="block text-xs font-bold text-[var(--text)]">
                      {t("username")}
                      <input
                        id="profile-username"
                        name="username"
                        type="text"
                        value={editUsername}
                        placeholder="asror_uz"
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditUsername(val);
                          const cleaned = val.trim().toLowerCase();
                          if (
                            !cleaned ||
                            cleaned === (profile?.username || "")
                          ) {
                            setUsernameStatus("idle");
                          } else if (
                            !usernameSchema.safeParse(cleaned).success
                          ) {
                            setUsernameStatus("invalid");
                          } else {
                            setUsernameStatus("checking");
                          }
                        }}
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                      />
                      {usernameStatus !== "idle" && (
                        <span
                          className={`mt-1 block text-[11px] ${
                            usernameStatus === "available"
                              ? "text-[var(--das)]"
                              : usernameStatus === "checking"
                                ? "text-[var(--muted)]"
                                : "text-[var(--die)]"
                          }`}
                        >
                          {usernameStatus === "checking"
                            ? t("usernameChecking")
                            : usernameStatus === "available"
                              ? t("usernameAvailable")
                              : usernameStatus === "taken"
                                ? t("usernameTaken")
                                : t("usernameInvalid")}
                        </span>
                      )}
                    </label>

                    <label className="block text-xs font-bold text-[var(--text)]">
                      {t("level")}
                      <select
                        value={editLevel}
                        onChange={(e) =>
                          setEditLevel(
                            e.target.value as (typeof LEVELS)[number],
                          )
                        }
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                      >
                        {LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-bold text-[var(--text)]">
                      {t("dailyGoal")}
                      <input
                        type="number"
                        min={5}
                        max={100}
                        step={5}
                        value={editGoal}
                        onChange={(e) =>
                          setEditGoal(Number(e.target.value) || 20)
                        }
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="submit"
                      variant="primary3d"
                      disabled={
                        savingProfile ||
                        !online ||
                        usernameStatus === "taken" ||
                        usernameStatus === "invalid"
                      }
                    >
                      {t("editSave")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditing(false)}
                    >
                      {t("editCancel")}
                    </Button>
                  </div>
                </form>
              </section>
            )}

            {/* 12-Week Activity Heatmap (Figma 1:1 7x12 grid-flow-col) */}
            <section className="surface p-6">
              <h2 className="mb-5 font-bold text-[var(--text)]">
                {t("heatmapTitle")}
              </h2>
              <div className="grid grid-flow-col grid-rows-7 gap-1.5">
                {stats.heatmap.map((cell) => (
                  <span
                    key={cell.day}
                    title={`${cell.day}: ${cell.count}`}
                    className={`aspect-square rounded-[4px] ${HEATMAP_CLASSES[cell.level]}`}
                  />
                ))}
              </div>
              <p className="mt-4 text-xs text-[var(--muted)]">
                {activeDays.length > 0
                  ? t("heatmapCaption", { streak: stats.streak })
                  : t("heatmapEmpty")}
              </p>
            </section>

            {/* Dynamic Achievements */}
            <section className="surface p-6">
              <h2 className="mb-5 font-bold text-[var(--text)]">
                {t("achievementsTitle")}
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {stats.badges.map((badge) => {
                  const label =
                    badge.id === "streak7"
                      ? t("badgeStreak7")
                      : badge.id === "words100"
                        ? t("badgeWords100")
                        : badge.id === "accuracy90"
                          ? t("badgeAccuracy90")
                          : t("badgeTests3");
                  return (
                    <div
                      key={badge.id}
                      className={`rounded-2xl border p-4 text-center ${
                        badge.unlocked
                          ? "border-[var(--primary)]/30 bg-[var(--soft)]"
                          : "border-[var(--line)] bg-[var(--soft)] opacity-70"
                      }`}
                    >
                      <span className="text-3xl" aria-hidden="true">
                        {badge.emoji}
                      </span>
                      <p className="mt-2 text-xs font-bold text-[var(--text)]">
                        {label}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-[var(--muted)]">
                        {badge.unlocked
                          ? t("badgeUnlocked")
                          : `${badge.current}/${badge.target} (${badge.percent}%)`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Settings & Account */}
          <aside className="space-y-6">
            <section className="surface p-6">
              <h2 className="mb-3 text-lg font-bold text-[var(--text)]">
                {t("settingsTitle")}
              </h2>

              <div className="divide-y divide-[var(--line)]">
                {/* Language */}
                <label className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <span>{t("languageLabel")}</span>
                  <select
                    aria-label={t("languageLabel")}
                    value={locale}
                    onChange={(e) => switchLocale(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-4 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="uz">UZ</option>
                    <option value="ru">RU</option>
                    <option value="en">EN</option>
                  </select>
                </label>

                {/* Theme */}
                <label className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <span>{t("themeLabel")}</span>
                  <select
                    aria-label={t("themeLabel")}
                    value={settings.theme}
                    onChange={(e) =>
                      void saveSettings({
                        theme: e.target.value as Preferences["theme"],
                      })
                    }
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-4 text-xs font-bold text-[var(--text)]"
                  >
                    <option value="light">{t("themeLight")}</option>
                    <option value="dark">{t("themeDark")}</option>
                    <option value="system">{t("themeSystem")}</option>
                  </select>
                </label>

                {/* Sound */}
                <div className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <span>{t("soundLabel")}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.autoplay}
                    aria-label={t("soundLabel")}
                    onClick={() =>
                      void saveSettings({ autoplay: !settings.autoplay })
                    }
                    className={`flex h-12 w-16 items-center rounded-full p-1.5 transition-colors ${
                      settings.autoplay
                        ? "bg-[var(--primary)]"
                        : "bg-[var(--track)]"
                    }`}
                  >
                    <span
                      className={`h-9 w-9 rounded-full bg-white shadow-sm transition-transform ${
                        settings.autoplay ? "translate-x-4" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Haptics */}
                <div className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <span>{t("hapticsLabel")}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hapticOn}
                    aria-label={t("hapticsLabel")}
                    onClick={() => {
                      const next = !hapticOn;
                      setHapticOn(next);
                      if (
                        next &&
                        typeof navigator !== "undefined" &&
                        navigator.vibrate
                      ) {
                        navigator.vibrate(40);
                      }
                    }}
                    className={`flex h-12 w-16 items-center rounded-full p-1.5 transition-colors ${
                      hapticOn ? "bg-[var(--primary)]" : "bg-[var(--track)]"
                    }`}
                  >
                    <span
                      className={`h-9 w-9 rounded-full bg-white shadow-sm transition-transform ${
                        hapticOn ? "translate-x-4" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Notifications */}
                <div className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <div>
                    <span>{t("notificationsLabel")}</span>
                    {notifDenied && (
                      <p className="text-[11px] text-[var(--die)]">
                        {t("notificationsDenied")}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifOn}
                    aria-label={t("notificationsLabel")}
                    onClick={() => void toggleNotifications()}
                    className={`flex h-12 w-16 items-center rounded-full p-1.5 transition-colors ${
                      notifOn ? "bg-[var(--primary)]" : "bg-[var(--track)]"
                    }`}
                  >
                    <span
                      className={`h-9 w-9 rounded-full bg-white shadow-sm transition-transform ${
                        notifOn ? "translate-x-4" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Reminder time */}
                <label className="flex min-h-16 items-center justify-between gap-3 text-sm text-[var(--text)]">
                  <span>{t("reminderTimeLabel")}</span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-xs font-bold text-[var(--text)]"
                  />
                </label>
              </div>

              <div className="mt-4 rounded-2xl bg-[var(--soft)] p-4 text-xs leading-5 text-[var(--muted)]">
                {isSignedIn ? t("cloudConnected") : t("guestNotice")}
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/profile/settings"
                  className="flex min-h-11 items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] transition-colors"
                >
                  <span>{t("allSettings")}</span>
                  <span>→</span>
                </Link>
                {isStaff && (
                  <Link
                    href="/admin"
                    className="flex min-h-11 items-center justify-between rounded-2xl border border-[var(--primary)]/40 bg-[var(--indigo-soft)] px-4 py-3 text-xs font-bold text-[var(--indigo)]"
                  >
                    <span>{t("adminPanel")}</span>
                    <span>→</span>
                  </Link>
                )}
                {!isSignedIn && (
                  <Link
                    href="/login"
                    className="flex min-h-11 items-center justify-center rounded-2xl border-b-4 border-[var(--primary-edge)] bg-[var(--primary)] px-4 py-3 text-xs font-bold text-white"
                  >
                    {t("signIn")}
                  </Link>
                )}
              </div>
            </section>

            {/* Account & Security */}
            {isSignedIn && (
              <section className="surface p-6 space-y-4">
                <h2 className="text-base font-bold text-[var(--text)]">
                  {t("accountTitle")}
                </h2>

                {profile?.email && (
                  <p className="truncate text-xs text-[var(--muted)]">
                    {profile.email}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {profile?.providers.includes("google") && (
                    <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--text)]">
                      {t("connectedGoogle")}
                    </span>
                  )}
                  {profile?.providers.includes("telegram") && (
                    <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--text)]">
                      {t("connectedTelegram")}
                    </span>
                  )}
                </div>

                <Link
                  href="/login?manage=1"
                  className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--indigo)] hover:underline"
                >
                  {t("manageProviders")} →
                </Link>

                <form
                  onSubmit={updateAccountSecurity}
                  className="space-y-3 border-t border-[var(--line)] pt-4"
                >
                  {!profile?.has_password && (
                    <p className="text-[11px] text-[var(--muted)]">
                      {t("telegramNoPassword")}
                    </p>
                  )}
                  {profile?.has_password && (
                    <input
                      id="profile-current-password"
                      name="current_password"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={t("currentPassword")}
                      className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                    />
                  )}
                  <input
                    id="profile-new-password"
                    name="new_password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t("newPassword")}
                    className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                  />
                  <input
                    id="profile-new-email"
                    name="new_email"
                    type="email"
                    autoComplete="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder={t("changeEmail")}
                    className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    disabled={
                      updatingSecurity || !online || (!newPassword && !newEmail)
                    }
                    className="w-full"
                  >
                    {t("changePassword")}
                  </Button>
                </form>

                <div className="flex flex-col gap-2 border-t border-[var(--line)] pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLogoutOpen(true)}
                  >
                    {t("logout")}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => setDeleteOpen(true)}
                  >
                    {t("deleteAccount")}
                  </Button>
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
            <h3 className="text-lg font-bold text-[var(--text)]">
              {t("logoutTitle")}
            </h3>
            <div className="flex gap-3">
              <Button
                variant="danger3d"
                disabled={loggingOut}
                onClick={performLogout}
                className="flex-1"
              >
                {t("logoutConfirm")}
              </Button>
              <Button
                variant="outline"
                onClick={() => setLogoutOpen(false)}
                className="flex-1"
              >
                {t("editCancel")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account 2-Step Confirmation Modal */}
      {deleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 space-y-4">
            <h3 className="text-lg font-bold text-[var(--die)]">
              {t("deleteTitle")}
            </h3>
            <p className="text-xs leading-5 text-[var(--muted)]">
              {t("deleteWarning")}
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder={t("deletePlaceholder")}
              className="min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 text-sm text-[var(--text)]"
            />
            <div className="flex gap-3">
              <Button
                variant="danger3d"
                disabled={deleting || !deleteConfirmText.trim()}
                onClick={confirmDeleteAccount}
                className="flex-1"
              >
                {t("deleteConfirm")}
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteOpen(false)}
                className="flex-1"
              >
                {t("editCancel")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
