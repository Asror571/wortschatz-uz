import type { BillingPlanId } from "@/lib/billing/payments";

export interface EntitlementState {
  isPremium: boolean;
  plan: "free" | BillingPlanId;
  expiresAt: string | null;
  dailySearchCount: number;
  dailySearchDate: string;
  referralCode: string;
  referralCount: number;
  referralBonusDays: number;
}

export const FREE_DAILY_SEARCH_LIMIT = 20;
const ENTITLEMENT_KEY = "lummeo_entitlement_v1";

/**
 * Global billing feature flag.
 * Default is FALSE (Lummeo is 100% free for everyone during launch/growth phase).
 * Set BILLING_ENABLED=true or NEXT_PUBLIC_BILLING_ENABLED=true to re-enable Premium paywalls.
 */
export function isBillingEnabled(
  env: Record<string, string | undefined> = typeof process !== "undefined"
    ? process.env
    : {},
): boolean {
  return (
    env.NEXT_PUBLIC_BILLING_ENABLED === "true" ||
    env.BILLING_ENABLED === "true" ||
    env.EXPO_PUBLIC_BILLING_ENABLED === "true"
  );
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultEntitlement(): EntitlementState {
  return {
    isPremium: false,
    plan: "free",
    expiresAt: null,
    dailySearchCount: 0,
    dailySearchDate: todayStr(),
    referralCode: `LUM${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    referralCount: 0,
    referralBonusDays: 0,
  };
}

export function loadEntitlement(): EntitlementState {
  if (typeof window === "undefined") return createDefaultEntitlement();
  try {
    const raw = window.localStorage.getItem(ENTITLEMENT_KEY);
    if (!raw) return createDefaultEntitlement();
    const parsed = JSON.parse(raw) as Partial<EntitlementState>;
    const base = createDefaultEntitlement();
    const today = todayStr();
    const expired =
      parsed.expiresAt && new Date(parsed.expiresAt).getTime() < Date.now();
    return {
      ...base,
      ...parsed,
      isPremium: Boolean(parsed.isPremium && !expired),
      plan: expired ? "free" : (parsed.plan ?? "free"),
      dailySearchCount:
        parsed.dailySearchDate === today ? (parsed.dailySearchCount ?? 0) : 0,
      dailySearchDate: today,
    };
  } catch {
    return createDefaultEntitlement();
  }
}

export function saveEntitlement(state: EntitlementState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

/**
 * Returns true if the user has access to all advanced features
 * (Synonyms, Grammar, Collocations, Differences, AI Translator, Offline Dictionary, Ad-free).
 * When BILLING_ENABLED=false, ALWAYS returns true for both signed-in and guest users.
 */
export function hasFullAccess(
  state: EntitlementState,
  billingEnabled = isBillingEnabled(),
): boolean {
  if (!billingEnabled) return true;
  return state.isPremium;
}

/**
 * When BILLING_ENABLED=false, daily search limits are disabled for everyone.
 */
export function canPerformSearch(
  state: EntitlementState,
  billingEnabled = isBillingEnabled(),
): boolean {
  if (!billingEnabled) return true;
  if (state.isPremium) return true;
  return state.dailySearchCount < FREE_DAILY_SEARCH_LIMIT;
}
