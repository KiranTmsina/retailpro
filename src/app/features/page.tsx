import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  FileSpreadsheet,
  Package,
  ShieldCheck,
  ShoppingCart,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { Button } from "@/components/ui/button";

const featureList = [
  {
    icon: ShoppingCart,
    title: "Point of Sale (POS)",
    desc: "Fast barcode & search-based billing, discounts, tax calculation, customer linking, and printable receipts.",
  },
  {
    icon: Package,
    title: "Inventory Management",
    desc: "Real-time stock in, stock out, stock adjustments, purchase orders, and full movement history.",
  },
  {
    icon: BarChart3,
    title: "Financial & Sales Reports",
    desc: "Daily, weekly, monthly, and yearly reports with clear revenue, gross profit, and net profit breakdowns.",
  },
  {
    icon: FileSpreadsheet,
    title: "CSV & PDF Exports",
    desc: "Export any sales, inventory, or profit & loss report for accounting and tax filing.",
  },
  {
    icon: Users,
    title: "Customer & Supplier CRM",
    desc: "Track customer purchase histories and manage supplier contacts and purchase records.",
  },
  {
    icon: Bell,
    title: "Low-Stock Alerts",
    desc: "Automatic alerts when product quantities fall below minimum stock thresholds.",
  },
  {
    icon: Building2,
    title: "Multi-Tenant Architecture",
    desc: "Strict server-side businessId isolation ensuring every shop's data stays private.",
  },
  {
    icon: CreditCard,
    title: "eSewa ePay Integration",
    desc: "Automated subscription billing, renewals, and server-verified eSewa payment history.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Security",
    desc: "Separate Super Admin and Shop Owner/Staff roles with bcrypt password hashing and HTTP-only JWT cookies.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8]">
      <PublicNavbar />
      <main className="flex-1 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
              Powerful Features for Modern Retail
            </h1>
            <p className="mt-3 text-[#71717A]">
              Every tool you need to manage inventory, serve customers faster,
              and grow your retail business.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featureList.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#FF4B26] mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-semibold text-[#1A1A1A] mb-2">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#71717A] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-14 text-center">
            <Link href="/register">
              <Button size="lg">Start Your RetailPro Account</Button>
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
