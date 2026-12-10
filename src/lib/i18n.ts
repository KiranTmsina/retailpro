import en from "@/locales/en.json";
import ne from "@/locales/ne.json";

export type Language = "en" | "ne";

export const translations: Record<Language, typeof en> = {
  en,
  ne,
};

export type TranslationKey = string;

const LEGACY_KEY_MAP: Record<string, string> = {
  dashboard: "nav.dashboard",
  posBilling: "nav.posBilling",
  products: "nav.products",
  categories: "nav.categories",
  inventory: "nav.inventory",
  sales: "nav.sales",
  purchases: "nav.purchases",
  customers: "nav.customers",
  suppliers: "nav.suppliers",
  expenses: "nav.expenses",
  reports: "nav.reports",
  teamStaff: "nav.teamStaff",
  subscription: "nav.subscription",
  supportFeedback: "nav.supportFeedback",
  settings: "nav.settings",
  logout: "nav.logout",
  workspace: "nav.workspace",
  plan: "nav.plan",
  loading: "common.loading",
  save: "common.save",
  cancel: "common.cancel",
  close: "common.close",
  delete: "common.delete",
  edit: "common.edit",
  actions: "common.actions",
  action: "common.action",
  status: "common.status",
  search: "common.search",
  date: "common.date",
  amount: "common.amount",
  total: "common.total",
  saving: "common.saving",
  saveChanges: "common.saveChanges",
  home: "public.home",
  features: "public.features",
  pricing: "public.pricing",
  about: "public.about",
  contact: "public.contact",
  login: "public.login",
  getStarted: "public.getStarted",
  overview: "nav.overview",
  businesses: "nav.businesses",
  users: "nav.users",
  plans: "nav.plans",
  subscriptions: "nav.subscriptions",
  esewaPayments: "nav.esewaPayments",
  superAdminControlPanel: "nav.superAdminControlPanel",
  systemOverview: "admin.systemOverview",
  platformMetricsSub: "admin.platformMetricsSub",
  needsAttention: "admin.needsAttention",
  unreadReports: "admin.unreadReports",
  expiringIn7Days: "admin.expiringIn7Days",
  newSignupsThisWeek: "admin.newSignupsThisWeek",
  totalBusinesses: "admin.totalBusinesses",
  totalUsers: "admin.totalUsers",
  activeSubscriptions: "admin.activeSubscriptions",
  expiredSubscriptions: "admin.expiredSubscriptions",
  subscriptionRevenue: "admin.subscriptionRevenue",
  recentRegisteredBusinesses: "admin.recentRegisteredBusinesses",
  storeUsersStaff: "admin.storeUsersStaff",
  storeUsersStaffSub: "admin.storeUsersStaffSub",
  addUser: "admin.addUser",
  removeUser: "admin.removeUser",
  storeName: "admin.storeName",
  ownerName: "admin.ownerName",
  totalStaff: "admin.totalStaff",
  viewStaff: "admin.viewStaff",
  deleteStore: "admin.deleteStore",
  remove: "admin.remove",
  tenantReports: "admin.tenantReports",
  tenantReportsSub: "admin.tenantReportsSub",
  tenantName: "admin.tenantName",
  subject: "admin.subject",
  message: "admin.message",
  markResolved: "admin.markResolved",
  resolved: "admin.resolved",
  noTenantReports: "admin.noTenantReports",
  esewaPaymentsSub: "admin.esewaPaymentsSub",
  transactionUuid: "admin.transactionUuid",
  transactionDetails: "admin.transactionDetails",
  esewaRefId: "admin.esewaRefId",
  planAndCycle: "admin.planAndCycle",
  timestamp: "admin.timestamp",
  issueRefund: "admin.issueRefund",
  refunding: "admin.refunding",
  noPaymentTransactions: "admin.noPaymentTransactions",
  confirmRefund: "admin.confirmRefund",
  subscriptionPlans: "admin.subscriptionPlans",
  subscriptionPlansSub: "admin.subscriptionPlansSub",
  yearlyLabel: "admin.yearlyLabel",
  maxStoresLabel: "admin.maxStoresLabel",
  maxUsersLabel: "admin.maxUsersLabel",
  maxProductsLabel: "admin.maxProductsLabel",
  unlimited: "admin.unlimited",
  editPlan: "admin.editPlan",
  planName: "admin.planName",
  monthlyPriceNpr: "admin.monthlyPriceNpr",
  yearlyPriceNpr: "admin.yearlyPriceNpr",
  maxStores: "admin.maxStores",
  maxUsers: "admin.maxUsers",
  maxProductsUnlimited: "admin.maxProductsUnlimited",
  perMonthShort: "admin.perMonthShort",
  inventoryManagement: "inventory.title",
  inventorySub: "inventory.subtitle",
  updateStock: "inventory.updateStock",
  product: "inventory.product",
  selectProduct: "inventory.selectProduct",
  movementType: "inventory.movementType",
  stockInPlus: "inventory.stockInPlus",
  stockOutMinus: "inventory.stockOutMinus",
  setExactQuantity: "inventory.setExactQuantity",
  quantity: "inventory.quantity",
  reasonNote: "inventory.reasonNote",
  reasonPlaceholder: "inventory.reasonPlaceholder",
  updateInventory: "inventory.updateInventory",
  stockMovementHistory: "inventory.stockMovementHistory",
  type: "inventory.colType",
  change: "inventory.colChange",
  newStock: "inventory.colNewStock",
  noStockMovements: "inventory.empty",
  stockPrefix: "inventory.stockPrefix",
  welcomeBack: "auth.welcomeBack",
  signInSub: "auth.signInSub",
  verifyYourEmail: "auth.verifyYourEmail",
  emailOrUsername: "auth.emailOrUsername",
  password: "auth.password",
  rememberMe: "auth.rememberMe",
  forgotPassword: "auth.forgotPassword",
  signIn: "auth.signIn",
  verifyAndSignIn: "auth.verifyAndSignIn",
  noAccount: "auth.noAccount",
  register: "auth.register",
  alreadyHaveAccount: "auth.alreadyHaveAccount",
  registerYourBusiness: "auth.registerYourBusiness",
  registerSub: "auth.registerSub",
  ownerFullName: "auth.ownerFullName",
  businessName: "auth.businessName",
  emailAddress: "auth.emailAddress",
  phoneNumber: "auth.phoneNumber",
  businessType: "auth.businessType",
  address: "auth.address",
  subscriptionPlan: "auth.subscriptionPlan",
  billingCycle: "auth.billingCycle",
  createBusinessAccount: "auth.createBusinessAccount",
  verifyAndContinue: "auth.verifyAndContinue",
  dashboardSub: "dashboard.sub",
  openPos: "dashboard.openPos",
  totalRevenue: "dashboard.totalRevenue",
  totalSales: "dashboard.totalSales",
  totalProducts: "dashboard.totalProducts",
  totalCustomers: "dashboard.totalCustomers",
  expensesThisMonth: "dashboard.expensesThisMonth",
  estimatedProfit: "dashboard.estimatedProfit",
  salesOverview7Days: "dashboard.salesOverview7Days",
  lowStockAlerts: "dashboard.lowStockAlerts",
  manage: "dashboard.manage",
  recentTransactions: "dashboard.recentTransactions",
  viewAll: "dashboard.viewAll",
  topSellingProducts: "dashboard.topSellingProducts",
  invoice: "dashboard.invoice",
  customer: "dashboard.customer",
  method: "dashboard.method",
  posSub: "pos.sub",
  searchProductsPlaceholder: "pos.searchProductsPlaceholder",
  currentBill: "pos.currentBill",
  cartEmpty: "pos.cartEmpty",
  walkInCustomer: "pos.walkInCustomer",
  paymentMethod: "pos.paymentMethod",
  discountNpr: "pos.discountNpr",
  subtotal: "pos.subtotal",
  itemTaxes: "pos.itemTaxes",
  discount: "pos.discount",
  completeSale: "pos.completeSale",
  productsSub: "products.sub",
  addProduct: "products.addProduct",
  editProduct: "products.editProduct",
  addNewProduct: "products.addNewProduct",
  categoriesSub: "categories.sub",
  addCategory: "categories.addCategory",
  allCategories: "categories.allCategories",
  teamSub: "team.subtitle",
  addStaffMember: "team.addStaffMember",
  resetPassword: "team.resetPassword",
  settingsSub: "settings.sub",
  businessInformation: "settings.businessInformation",
  branding: "settings.branding",
  changePassword: "settings.changePassword",
  saveBranding: "settings.saveBranding",
  updatePassword: "settings.updatePassword",
};

function getNestedValue(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

export function translateKey(lang: Language, key: string): string {
  const resolvedPath = LEGACY_KEY_MAP[key] || key;
  return (
    getNestedValue(translations[lang], resolvedPath) ??
    getNestedValue(translations.en, resolvedPath) ??
    key
  );
}

const NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toNepaliDigits(value: string): string {
  return value.replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)] || d);
}

function translateDynamicFeatureText(trimmed: string, lang: Language): string | null {
  if (lang !== "ne") return null;

  const storeMatch = trimmed.match(/^(\d+)\s+Stores?$/i);
  if (storeMatch) {
    const count = Number(storeMatch[1]);
    return `${toNepaliDigits(storeMatch[1])} ${count === 1 ? "स्टोर" : "स्टोरहरू"}`;
  }

  const userMatch = trimmed.match(/^(\d+)\s+Users?$/i);
  if (userMatch) {
    const count = Number(userMatch[1]);
    return `${toNepaliDigits(userMatch[1])} ${count === 1 ? "प्रयोगकर्ता" : "प्रयोगकर्ताहरू"}`;
  }

  const productMatch = trimmed.match(/^Maximum\s+([\d,]+)\s+products?$/i);
  if (productMatch) {
    return `अधिकतम ${toNepaliDigits(productMatch[1])} उत्पादनहरू`;
  }

  return null;
}

/**
 * Translates dynamic database values (e.g. COMPLETED, PENDING, SALE, SHOP_OWNER, ACTIVE, Basic Plan)
 * based on the active language, falling back to the raw value if no mapping exists.
 */
export function translateStatus(
  rawValue?: string | null,
  lang: Language = "en"
): string {
  if (!rawValue) return "";
  const trimmed = String(rawValue).trim();
  const dict = translations[lang].dynamic as Record<string, string>;
  const enDict = translations.en.dynamic as Record<string, string>;
  return (
    dict[trimmed] ??
    dict[trimmed.toUpperCase()] ??
    translateDynamicFeatureText(trimmed, lang) ??
    enDict[trimmed] ??
    enDict[trimmed.toUpperCase()] ??
    trimmed
  );
}

export function translateDynamicValue(
  lang: Language,
  rawValue?: string | null
): string {
  return translateStatus(rawValue, lang);
}
