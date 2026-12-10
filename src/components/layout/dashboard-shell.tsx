"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-provider";
import { LanguageToggle, useLanguage } from "@/components/language-provider";
import { TranslationKey } from "@/lib/i18n";
import { hasFeatureAccess, PlanFeature } from "@/lib/plans";

const navItems: Array<{
  href: string;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
  feature?: PlanFeature;
}> = [
  { href: "/dashboard", labelKey: "dashboard", icon: LayoutDashboard, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/pos", labelKey: "posBilling", icon: ShoppingCart, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/products", labelKey: "products", icon: Package, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/categories", labelKey: "categories", icon: FolderTree, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/inventory", labelKey: "inventory", icon: Boxes, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/sales", labelKey: "sales", icon: Receipt, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/purchases", labelKey: "purchases", icon: ShoppingBag, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/customers", labelKey: "customers", icon: Users, roles: ["SHOP_OWNER", "Owner"], feature: "CUSTOMERS" },
  { href: "/dashboard/suppliers", labelKey: "suppliers", icon: Truck, roles: ["SHOP_OWNER", "Owner"], feature: "SUPPLIERS" },
  { href: "/dashboard/expenses", labelKey: "expenses", icon: Wallet, roles: ["SHOP_OWNER", "Owner"], feature: "EXPENSES" },
  { href: "/dashboard/reports", labelKey: "reports", icon: BarChart3, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/team", labelKey: "teamStaff", icon: UserCog, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/subscription", labelKey: "subscription", icon: CreditCard, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/support", labelKey: "supportFeedback", icon: MessageSquarePlus, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/settings", labelKey: "settings", icon: Settings, roles: ["SHOP_OWNER", "Owner"] },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    email?: string;
    role: string;
  } | null>(null);
  const [businessName, setBusinessName] = useState("My Store");
  const [logoUrl, setLogoUrl] = useState("");
  const [subStatus, setSubStatus] = useState<string | null>(null);
  const [activePlanCode, setActivePlanCode] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) {
          if (data.user.role === "SUPER_ADMIN") {
            router.push("/admin");
            return;
          }
          if (data.user.requirePasswordChange) {
            router.push("/change-password");
            return;
          }
          setUser(data.user);
          if (data.business) {
            setBusinessName(
              data.business.customName ||
                data.business.businessName ||
                "My Store"
            );
            setLogoUrl(data.business.logoUrl || "");
          }
          if (data.subscription?.status) {
            setSubStatus(data.subscription.status);
          }
          setActivePlanCode(
            data.activePlanCode ||
              (data.subscription?.status === "ACTIVE"
                ? data.subscription.planCode
                : "BASIC")
          );
        }
      })
      .catch(() => {});
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const userRole = user?.role || "SHOP_OWNER";
  const isCashier = userRole === "CASHIER" || userRole === "Cashier";
  const isOwner = userRole === "SHOP_OWNER" || userRole === "Owner";
  const effectivePlan = activePlanCode || "BASIC";
  const visibleNavItems = navItems.filter(
    (item) =>
      item.roles.includes(userRole) &&
      (!item.feature || hasFeatureAccess(effectivePlan, item.feature))
  );

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-[#E5E7EB] bg-white transition-all duration-200 shrink-0 no-print",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-gray-100",
            collapsed ? "justify-center gap-1 px-2" : "justify-between px-4"
          )}
        >
          <Link
            href={isCashier ? "/dashboard/pos" : "/dashboard"}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="bg-[#FF4B26] rounded-lg p-1.5 flex items-center justify-center shrink-0">
              <Store className={cn("text-white", collapsed ? "w-4 h-4" : "w-5 h-5")} />
            </div>
            {!collapsed && (
              <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white truncate">
                Retail<span className="text-[#FF4B26]">Pro</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="shrink-0 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? t(item.labelKey) : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-2" : "px-3",
                  active
                    ? "bg-[#FF4B26] text-white shadow-xs"
                    : "text-[#71717A] hover:bg-gray-100 hover:text-[#1A1A1A]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-3">
          <button
            onClick={handleLogout}
            title={collapsed ? t("logout") : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-[#71717A] hover:bg-red-50 hover:text-[#DC2626] transition-colors cursor-pointer",
              collapsed ? "justify-center px-2" : "px-3"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t("logout")}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full flex flex-col border-r border-[#E5E7EB]">
            <div className="flex h-16 items-center justify-between px-4 border-b border-gray-100">
              <Link
                href={isCashier ? "/dashboard/pos" : "/dashboard"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="bg-[#FF4B26] rounded-lg p-1.5 flex items-center justify-center shrink-0">
                  <Store className="text-white w-5 h-5" />
                </div>
                <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                  Retail<span className="text-[#FF4B26]">Pro</span>
                </span>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#FF4B26] text-white"
                        : "text-[#71717A] hover:bg-gray-100 hover:text-[#1A1A1A]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-gray-100 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>{t("logout")}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-gray-600 hover:bg-gray-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={businessName}
                  className="h-9 w-9 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                />
              )}
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A1A]">
                  {businessName}
                </h2>
                <p className="text-xs text-[#71717A] hidden sm:block">
                  {isCashier ? "CASHIER" : "SHOP_OWNER"} {t("workspace")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {subStatus && isOwner && (
              <Link href="/dashboard/subscription">
                <Badge
                  variant={subStatus === "ACTIVE" ? "success" : "warning"}
                  className="cursor-pointer"
                >
                  {t("plan")}: {subStatus}
                </Badge>
              </Link>
            )}
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium text-[#1A1A1A]">
                {user?.name || t("loading")}
              </span>
              <span className="text-xs text-[#71717A]">{user?.email || ""}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
