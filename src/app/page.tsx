import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Layers,
  Package,
  ShieldCheck,
  ShoppingCart,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { PricingSection } from "@/components/pricing-section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: ShoppingCart,
    title: "Fast POS Billing",
    description:
      "Process checkouts in seconds with barcode scanning, instant cart updates, discounts, tax calculation, and printable invoices.",
  },
  {
    icon: Package,
    title: "Real-Time Inventory",
    description:
      "Track stock in, stock out, and adjustments automatically. Receive low-stock alerts before bestsellers run out.",
  },
  {
    icon: BarChart3,
    title: "Sales & Profit Analytics",
    description:
      "Monitor daily, weekly, and monthly revenue, gross profit, and net profit with interactive charts and CSV/PDF exports.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Isolation",
    description:
      "Every business operates in its own isolated workspace with role-based access control and server-side data protection.",
  },
  {
    icon: Users,
    title: "Customers & Suppliers",
    description:
      "Maintain customer purchase histories, supplier records, and purchase orders in one unified directory.",
  },
  {
    icon: CreditCard,
    title: "eSewa Subscription Billing",
    description:
      "Seamless plan upgrades and renewals powered by eSewa ePay with server-verified transactions and automated receipts.",
  },
];

const steps = [
  {
    step: "01",
    title: "Register Your Business",
    description:
      "Create your account, verify your email via Gmail, and set up your store profile in under two minutes.",
  },
  {
    step: "02",
    title: "Choose a Plan & Pay via eSewa",
    description:
      "Select Basic, Standard, or Premium and complete your subscription securely with eSewa ePay.",
  },
  {
    step: "03",
    title: "Manage Products, POS & Reports",
    description:
      "Add your inventory, start billing customers at the POS counter, and track profits in real time.",
  },
];

const faqs = [
  {
    q: "How does multi-tenant data isolation work?",
    a: "Every business is assigned a unique businessId. All products, sales, customers, and financial records are strictly scoped and verified on the server so no shop can ever view another shop's data.",
  },
  {
    q: "How do I pay for my subscription?",
    a: "RetailPro integrates directly with eSewa ePay. When you select a plan, you are redirected to eSewa, and your subscription activates immediately after server-side payment verification.",
  },
  {
    q: "Can I upgrade or downgrade my plan later?",
    a: "Yes. You can switch between Basic, Standard, and Premium plans at any time from your Shop Owner Dashboard under Subscription.",
  },
  {
    q: "Does POS billing automatically update inventory?",
    a: "Yes. Every completed sale automatically deducts sold quantities from your product stock and records a stock movement entry.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-6">
                <Badge variant="default" className="px-3 py-1 text-xs">
                  Built for Modern Retail Businesses
                </Badge>
                <h1 className="text-4xl font-bold tracking-tight text-[#172554] sm:text-5xl lg:text-[3.25rem] leading-[1.12]">
                  Manage Your Retail Store{" "}
                  <span className="text-[#2563EB]">Smarter &amp; Faster.</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  RetailPro is an all-in-one multi-tenant Retail Management
                  System with POS billing, real-time inventory, expense
                  tracking, and eSewa subscription management.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link href="/register">
                    <Button size="lg" className="gap-2">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/pricing">
                    <Button variant="outline" size="lg">
                      View Pricing
                    </Button>
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                    eSewa ePay Integrated
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                    Isolated Tenant Data
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                    Real-Time POS
                  </span>
                </div>
              </div>

              {/* Product Dashboard Preview */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-400" />
                      <div className="h-3 w-3 rounded-full bg-amber-400" />
                      <div className="h-3 w-3 rounded-full bg-emerald-400" />
                      <span className="ml-2 text-xs font-medium text-slate-400">
                        RetailPro — Shop Owner Dashboard
                      </span>
                    </div>
                    <Badge variant="success">Live</Badge>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: "Total Revenue", val: "NPR 2,45,800", change: "+12%" },
                      { label: "Total Sales", val: "418", change: "+8%" },
                      { label: "Products", val: "326", change: "Active" },
                      { label: "Est. Profit", val: "NPR 64,200", change: "+15%" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                      >
                        <p className="text-[11px] font-medium text-slate-500">
                          {stat.label}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#172554]">
                          {stat.val}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#16A34A]">
                          {stat.change}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-slate-700">
                          Revenue Overview
                        </span>
                        <span className="text-[11px] text-slate-400">This Week</span>
                      </div>
                      <div className="flex items-end gap-2 h-24 pt-2">
                        {[45, 68, 52, 85, 74, 95, 80].map((h, i) => (
                          <div
                            key={i}
                            className="flex-1 rounded-t-md bg-[#2563EB]/85"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-2">
                      <span className="text-xs font-semibold text-slate-700 block">
                        Low Stock Alerts
                      </span>
                      {["Wireless Mouse", "USB-C Cable", "Notebook A4"].map(
                        (item) => (
                          <div
                            key={item}
                            className="flex items-center justify-between text-[11px] bg-white rounded-lg px-2.5 py-1.5 border border-slate-100"
                          >
                            <span className="text-slate-700 truncate">{item}</span>
                            <span className="text-[#DC2626] font-medium">Low</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Features */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <Badge variant="default" className="mb-3">
                Core Capabilities
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
                Everything you need to run your retail business
              </h2>
              <p className="mt-3 text-slate-600">
                From point-of-sale billing to multi-store inventory and financial
                reporting, RetailPro keeps every operation organized.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-2">
                      {f.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How RetailPro Works */}
        <section className="py-16 bg-white border-y border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
                How RetailPro Works
              </h2>
              <p className="mt-3 text-slate-600">
                Get your store online and start billing in three simple steps.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {steps.map((s) => (
                <div
                  key={s.step}
                  className="relative rounded-xl border border-slate-200 bg-[#F8FAFC] p-6"
                >
                  <span className="text-3xl font-bold text-[#2563EB]/25">
                    {s.step}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-[#172554]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Subscription Pricing */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
                Simple, transparent pricing
              </h2>
              <p className="mt-3 text-slate-600">
                Choose the plan that fits your business. Upgrade or downgrade
                anytime with eSewa.
              </p>
            </div>
            <PricingSection />
          </div>
        </section>

        {/* Benefits for Retail Businesses */}
        <section className="py-16 bg-white border-y border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              <div className="space-y-4">
                <Badge variant="default">Why RetailPro</Badge>
                <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
                  Built for accuracy, speed, and peace of mind
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Replace manual registers and disconnected spreadsheets with a
                  secure cloud platform that tracks every rupee and every item.
                </p>
                <ul className="space-y-3 pt-2">
                  {[
                    "Prevent overselling with automatic stock validation at POS",
                    "Distinguish revenue, gross profit, and net profit clearly",
                    "Export daily, monthly, and yearly reports to CSV or PDF",
                    "Access your store securely from any device",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    icon: TrendingUp,
                    title: "Profit Clarity",
                    desc: "Real-time COGS & expense tracking",
                  },
                  {
                    icon: Layers,
                    title: "Stock Control",
                    desc: "Full movement audit trail",
                  },
                  {
                    icon: Store,
                    title: "Multi-Store",
                    desc: "Scale up to 5 stores",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Bank-Grade Auth",
                    desc: "Hashed passwords & JWT sessions",
                  },
                ].map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                    >
                      <Icon className="h-6 w-6 text-[#2563EB] mb-3" />
                      <h3 className="font-semibold text-slate-900 text-sm">
                        {b.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{b.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-[#172554]">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <h3 className="font-semibold text-slate-900">{faq.q}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
