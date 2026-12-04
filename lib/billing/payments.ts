export type BillingPlanId = "monthly" | "semiannual" | "yearly";
export type PaymentProviderId =
  "payme" | "click" | "uzum" | "apple" | "google" | "test";

export interface BillingPlan {
  id: BillingPlanId;
  titleUz: string;
  durationMonths: number;
  priceUzs: number;
  originalPriceUzs: number;
  monthlyEquivalentUzs: number;
  discountPct: number;
  recommended?: boolean;
  badgeUz?: string;
}

export const LUMMEO_PLANS: BillingPlan[] = [
  {
    id: "monthly",
    titleUz: "Oylik",
    durationMonths: 1,
    priceUzs: 19000,
    originalPriceUzs: 24000,
    monthlyEquivalentUzs: 19000,
    discountPct: 21,
  },
  {
    id: "semiannual",
    titleUz: "6 oylik",
    durationMonths: 6,
    priceUzs: 90000,
    originalPriceUzs: 114000,
    monthlyEquivalentUzs: 15000,
    discountPct: 21,
    badgeUz: "21% tejash",
  },
  {
    id: "yearly",
    titleUz: "Yillik",
    durationMonths: 12,
    priceUzs: 144000,
    originalPriceUzs: 228000,
    monthlyEquivalentUzs: 12000,
    discountPct: 37,
    recommended: true,
    badgeUz: "Eng foydali · 37% tejash",
  },
];

export interface CheckoutSessionResult {
  orderId: string;
  provider: PaymentProviderId;
  plan: BillingPlan;
  status: "activated_test" | "redirect_required";
  checkoutUrl?: string;
  expiresAt: string;
}

export interface PaymentProviderAdapter {
  id: PaymentProviderId;
  labelUz: string;
  createCheckout(plan: BillingPlan, userRef: string): CheckoutSessionResult;
}

function addMonthsIso(months: number, now = new Date()): string {
  const d = new Date(now.getTime());
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}

function makeOrderId(provider: PaymentProviderId): string {
  return `lum_${provider}_${Date.now().toString(36)}`;
}

const ADAPTERS: Record<PaymentProviderId, PaymentProviderAdapter> = {
  payme: {
    id: "payme",
    labelUz: "Payme",
    createCheckout(plan, userRef) {
      const orderId = makeOrderId("payme");
      const merchant = process.env.PAYME_MERCHANT_ID;
      if (!merchant) {
        return {
          orderId,
          provider: "payme",
          plan,
          status: "activated_test",
          expiresAt: addMonthsIso(plan.durationMonths),
        };
      }
      const params = Buffer.from(
        `m=${merchant};ac.order_id=${orderId};ac.user=${userRef};a=${plan.priceUzs * 100}`,
      ).toString("base64");
      return {
        orderId,
        provider: "payme",
        plan,
        status: "redirect_required",
        checkoutUrl: `https://checkout.paycom.uz/${params}`,
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
  click: {
    id: "click",
    labelUz: "Click",
    createCheckout(plan) {
      const orderId = makeOrderId("click");
      const serviceId = process.env.CLICK_SERVICE_ID;
      const merchantId = process.env.CLICK_MERCHANT_ID;
      if (!serviceId || !merchantId) {
        return {
          orderId,
          provider: "click",
          plan,
          status: "activated_test",
          expiresAt: addMonthsIso(plan.durationMonths),
        };
      }
      return {
        orderId,
        provider: "click",
        plan,
        status: "redirect_required",
        checkoutUrl: `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${plan.priceUzs}&transaction_param=${orderId}`,
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
  uzum: {
    id: "uzum",
    labelUz: "Uzum Bank",
    createCheckout(plan) {
      return {
        orderId: makeOrderId("uzum"),
        provider: "uzum",
        plan,
        status: "activated_test",
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
  apple: {
    id: "apple",
    labelUz: "App Store (IAP)",
    createCheckout(plan) {
      return {
        orderId: makeOrderId("apple"),
        provider: "apple",
        plan,
        status: "activated_test",
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
  google: {
    id: "google",
    labelUz: "Google Play (IAP)",
    createCheckout(plan) {
      return {
        orderId: makeOrderId("google"),
        provider: "google",
        plan,
        status: "activated_test",
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
  test: {
    id: "test",
    labelUz: "Test rejimi (Bepul sinov)",
    createCheckout(plan) {
      return {
        orderId: makeOrderId("test"),
        provider: "test",
        plan,
        status: "activated_test",
        expiresAt: addMonthsIso(plan.durationMonths),
      };
    },
  },
};

export function getPlanById(id: BillingPlanId): BillingPlan {
  return LUMMEO_PLANS.find((p) => p.id === id) ?? LUMMEO_PLANS[2];
}

export function createPaymentCheckout(
  provider: PaymentProviderId,
  planId: BillingPlanId,
  userRef = "guest",
): CheckoutSessionResult {
  const plan = getPlanById(planId);
  const adapter = ADAPTERS[provider] ?? ADAPTERS.test;
  return adapter.createCheckout(plan, userRef);
}

export function formatUzs(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so‘m`;
}
