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

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/pos", label: "POS Billing", icon: ShoppingCart, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/products", label: "Products", icon: Package, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/categories", label: "Categories", icon: FolderTree, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/inventory", label: "Inventory", icon: Boxes, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/sales", label: "Sales", icon: Receipt, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/purchases", label: "Purchases", icon: ShoppingBag, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/customers", label: "Customers", icon: Users, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/suppliers", label: "Suppliers", icon: Truck, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/expenses", label: "Expenses", icon: Wallet, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/team", label: "Team & Staff", icon: UserCog, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard, roles: ["SHOP_OWNER", "Owner"] },
  { href: "/dashboard/support", label: "Support & Feedback", icon: MessageSquarePlus, roles: ["SHOP_OWNER", "Owner", "CASHIER", "Cashier"] },
  { href: "/dashboard/settings", label: "Settings", icon: Settings, roles: ["SHOP_OWNER", "Owner"] },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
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

  useEffect(() => {
    fetch("/api/auth/me")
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
  const visibleNavItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-slate-200 bg-white transition-all duration-200 shrink-0 no-print",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-slate-100",
            collapsed ? "justify-center gap-1 px-2" : "justify-between px-4"
          )}
        >
          <Link
            href={isCashier ? "/dashboard/pos" : "/dashboard"}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-lg bg-[#172554] text-white",
                collapsed ? "h-8 w-8" : "h-9 w-9"
              )}
            >
              <Store className={collapsed ? "h-4 w-4" : "h-5 w-5"} />
            </div>
            {!collapsed && (
              <span className="text-lg font-bold tracking-tight text-[#172554] truncate">
                Retail<span className="text-[#2563EB]">Pro</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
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
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-2" : "px-3",
                  active
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <button
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-[#DC2626] transition-colors cursor-pointer",
              collapsed ? "justify-center px-2" : "px-3"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full flex flex-col border-r border-slate-200">
            <div className="flex h-16 items-center justify-between px-4 border-b border-slate-100">
              <span className="text-lg font-bold text-[#172554]">
                Retail<span className="text-[#2563EB]">Pro</span>
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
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
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-100 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={businessName}
                  className="h-9 w-9 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              )}
              <div>
                <h2 className="text-sm font-semibold text-[#172554]">
                  {businessName}
                </h2>
                <p className="text-xs text-slate-500 hidden sm:block">
                  {isCashier ? "CASHIER" : "SHOP_OWNER"} Workspace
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
                  Plan: {subStatus}
                </Badge>
              </Link>
            )}
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium text-slate-900">
                {user?.name || "Loading..."}
              </span>
              <span className="text-xs text-slate-500">{user?.email || ""}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
