export type PlanCode = "BASIC" | "STANDARD" | "PREMIUM";

export type PlanFeature =
  | "POS"
  | "INVENTORY"
  | "BASIC_REPORTS"
  | "ADVANCED_POS"
  | "SUPPLIERS"
  | "CUSTOMERS"
  | "EXPENSES"
  | "ADVANCED_REPORTS"
  | "ADVANCED_ANALYTICS"
  | "STOCK_NOTIFICATIONS"
  | "REPORT_EXPORTS"
  | "PRIORITY_SUPPORT";

export interface PlanLike {
  maxStores: number;
  maxUsers: number;
  maxProducts: number;
  features?: string[];
}

const PLAN_FEATURES: Record<PlanCode, ReadonlySet<PlanFeature>> = {
  BASIC: new Set<PlanFeature>(["POS", "INVENTORY", "BASIC_REPORTS"]),
  STANDARD: new Set<PlanFeature>([
    "POS",
    "INVENTORY",
    "BASIC_REPORTS",
    "ADVANCED_POS",
    "SUPPLIERS",
    "CUSTOMERS",
    "EXPENSES",
    "ADVANCED_REPORTS",
  ]),
  PREMIUM: new Set<PlanFeature>([
    "POS",
    "INVENTORY",
    "BASIC_REPORTS",
    "ADVANCED_POS",
    "SUPPLIERS",
    "CUSTOMERS",
    "EXPENSES",
    "ADVANCED_REPORTS",
    "ADVANCED_ANALYTICS",
    "STOCK_NOTIFICATIONS",
    "REPORT_EXPORTS",
    "PRIORITY_SUPPORT",
  ]),
};

export function resolvePlanCode(
  userPlan?:
    | string
    | { code?: string; planCode?: string; status?: string }
    | null
): PlanCode | null {
  if (!userPlan) return null;
  if (typeof userPlan === "string") {
    const normalized = userPlan.trim().toUpperCase();
    if (
      normalized === "BASIC" ||
      normalized === "STANDARD" ||
      normalized === "PREMIUM"
    ) {
      return normalized;
    }
    return null;
  }

  if (
    userPlan.status &&
    userPlan.status.toUpperCase() !== "ACTIVE"
  ) {
    return null;
  }

  const raw = userPlan.planCode || userPlan.code;
  return raw ? resolvePlanCode(raw) : null;
}

/**
 * Checks whether a given subscription plan grants access to a platform feature.
 */
export function hasFeatureAccess(
  userPlan:
    | string
    | { code?: string; planCode?: string; status?: string }
    | null
    | undefined,
  featureName: PlanFeature
): boolean {
  const planCode = resolvePlanCode(userPlan);
  if (!planCode) return false;
  return PLAN_FEATURES[planCode].has(featureName);
}

export function getRequiredPlanForFeature(
  featureName: PlanFeature
): PlanCode {
  if (PLAN_FEATURES.BASIC.has(featureName)) return "BASIC";
  if (PLAN_FEATURES.STANDARD.has(featureName)) return "STANDARD";
  return "PREMIUM";
}

const STORE_FEATURE_RE = /^\d+\s+Stores?$/i;
const USER_FEATURE_RE = /^\d+\s+Users?$/i;
const PRODUCT_FEATURE_RE =
  /^(Maximum\s+[\d,]+\s+products?|Unlimited\s+products?)$/i;

export function formatStoresFeature(maxStores: number): string {
  return `${maxStores} ${maxStores === 1 ? "Store" : "Stores"}`;
}

export function formatUsersFeature(maxUsers: number): string {
  return `${maxUsers} ${maxUsers === 1 ? "User" : "Users"}`;
}

export function formatProductsFeature(maxProducts: number): string {
  if (maxProducts === -1) return "Unlimited products";
  return `Maximum ${maxProducts.toLocaleString("en-US")} products`;
}

/**
 * Keeps the human-readable `features` bullet list aligned with the numeric
 * `maxStores`, `maxUsers`, and `maxProducts` limits stored on a plan.
 */
export function syncPlanFeatures(
  existingFeatures: string[] | undefined,
  limits: { maxStores: number; maxUsers: number; maxProducts: number }
): string[] {
  const storeLabel = formatStoresFeature(limits.maxStores);
  const userLabel = formatUsersFeature(limits.maxUsers);
  const productLabel = formatProductsFeature(limits.maxProducts);

  const list = Array.isArray(existingFeatures) ? [...existingFeatures] : [];
  let hasStore = false;
  let hasUser = false;
  let hasProduct = false;

  const updated = list.map((item) => {
    const trimmed = item.trim();
    if (STORE_FEATURE_RE.test(trimmed)) {
      hasStore = true;
      return storeLabel;
    }
    if (USER_FEATURE_RE.test(trimmed)) {
      hasUser = true;
      return userLabel;
    }
    if (PRODUCT_FEATURE_RE.test(trimmed)) {
      hasProduct = true;
      return productLabel;
    }
    return item;
  });

  if (!hasProduct) updated.unshift(productLabel);
  if (!hasUser) updated.unshift(userLabel);
  if (!hasStore) updated.unshift(storeLabel);

  return updated;
}

export function withSyncedPlanFeatures<T extends PlanLike>(plan: T): T {
  return {
    ...plan,
    features: syncPlanFeatures(plan.features, {
      maxStores: plan.maxStores,
      maxUsers: plan.maxUsers,
      maxProducts: plan.maxProducts,
    }),
  };
}
