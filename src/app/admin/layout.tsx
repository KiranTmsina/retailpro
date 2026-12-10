"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  Layers,
  LogOut,
  Receipt,
  Store,
  Users,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-provider";
import { LanguageToggle, useLanguage } from "@/components/language-provider";
import { TranslationKey } from "@/lib/i18n";

const adminNav: Array<{
  href: string;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { href: "/admin", labelKey: "overview", icon: LayoutDashboard },
  { href: "/admin/businesses", labelKey: "businesses", icon: Building2 },
  { href: "/admin/users", labelKey: "users", icon: Users },
  { href: "/admin/plans", labelKey: "plans", icon: Layers },
  { href: "/admin/subscriptions", labelKey: "subscriptions", icon: CreditCard },
  { href: "/admin/payments", labelKey: "esewaPayments", icon: Receipt },
  { href: "/admin/reports", labelKey: "reports", icon: BarChart3 },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((d) => {
        if (d?.user && d.user.role !== "SUPER_ADMIN") {
          router.push("/dashboard");
        }
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex">
      <aside className="hidden md:flex w-64 flex-col border-r border-[#E5E7EB] bg-white">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-gray-100">
          <div className="bg-[#FF4B26] rounded-lg p-1.5 flex items-center justify-center">
            <Store className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            Retail<span className="text-[#FF4B26]">Pro</span>
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#FF4B26] text-white shadow-xs"
                    : "text-[#71717A] hover:bg-gray-100 hover:text-[#1A1A1A]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{t("logout")}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#E5E7EB] bg-white px-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#1A1A1A]">
            {t("superAdminControlPanel")}
          </h2>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
