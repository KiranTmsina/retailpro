"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const defaultPlans = [
  {
    id: "BASIC",
    name: "Basic Plan",
    monthlyPrice: 499,
    yearlyPrice: 4990,
    description: "Essential tools for single-store retail shops starting out.",
    popular: false,
    features: [
      "1 Store",
      "1 User",
      "Maximum 100 products",
      "Basic POS billing",
      "Basic inventory tracking",
      "Basic sales reports",
    ],
  },
  {
    id: "STANDARD",
    name: "Standard Plan",
    monthlyPrice: 999,
    yearlyPrice: 9990,
    description: "Complete retail operations for growing multi-staff shops.",
    popular: true,
    features: [
      "2 Stores",
      "5 Users",
      "Maximum 1,000 products",
      "Advanced POS & discounts",
      "Supplier & Customer management",
      "Expense management",
      "Advanced reports",
    ],
  },
  {
    id: "PREMIUM",
    name: "Premium Plan",
    monthlyPrice: 1999,
    yearlyPrice: 19990,
    description: "Full-scale analytics and unlimited inventory for enterprises.",
    popular: false,
    features: [
      "5 Stores",
      "15 Users",
      "Unlimited products",
      "All Standard features",
      "Advanced analytics",
      "Low-stock notifications",
      "CSV & PDF report exports",
      "Priority support",
    ],
  },
];

export function PricingSection({ darkHeader = false }: { darkHeader?: boolean }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [plans, setPlans] = useState(defaultPlans);

  useEffect(() => {
    fetch("/api/plans", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans?.length) {
          setPlans(
            data.plans.map((dbPlan: any) => {
              const fallback =
                defaultPlans.find((d) => d.id === dbPlan.code) ||
                defaultPlans[0];
              return {
                id: dbPlan.code,
                name: dbPlan.name || fallback.name,
                monthlyPrice: dbPlan.monthlyPrice,
                yearlyPrice: dbPlan.yearlyPrice ?? dbPlan.monthlyPrice * 10,
                description: fallback.description,
                popular: dbPlan.code === "STANDARD",
                features:
                  dbPlan.features?.length > 0
                    ? dbPlan.features
                    : fallback.features,
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="w-full">
      <div className="flex justify-center mb-10">
        <div
          className={cn(
            "inline-flex items-center rounded-full p-1 border",
            darkHeader
              ? "bg-white/10 border-white/20"
              : "bg-gray-100 border-[#E5E7EB]"
          )}
        >
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition-all cursor-pointer",
              billing === "monthly"
                ? "bg-white text-[#1A1A1A] shadow-xs"
                : darkHeader
                ? "text-white/80 hover:text-white"
                : "text-[#71717A] hover:text-[#1A1A1A]"
            )}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition-all cursor-pointer",
              billing === "yearly"
                ? "bg-white text-[#1A1A1A] shadow-xs"
                : darkHeader
                ? "text-white/80 hover:text-white"
                : "text-[#71717A] hover:text-[#1A1A1A]"
            )}
          >
            Annual Billing
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 max-w-6xl mx-auto items-stretch">
        {plans.map((plan) => {
          const price =
            billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
          return (
            <div
              key={plan.id}
              className={cn(
                "relative h-full flex flex-col rounded-2xl bg-white p-7 border transition-shadow",
                plan.popular
                  ? "border-[#FF4B26] shadow-lg ring-1 ring-[#FF4B26]/20"
                  : "border-[#E5E7EB] shadow-xs hover:shadow-md"
              )}
            >
              <div className="min-h-[144px] flex flex-col justify-between mb-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 min-h-[28px]">
                    <h3 className="text-lg font-semibold text-[#1A1A1A]">
                      {plan.name}
                    </h3>
                    {plan.popular && (
                      <Badge variant="default" className="font-semibold shrink-0">
                        Popular
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-3xl font-bold tracking-tight text-[#1A1A1A]">
                      NPR {price.toLocaleString()}
                    </span>
                    <span className="text-sm text-[#71717A]">
                      /{billing === "monthly" ? "Month" : "Year"}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#71717A] leading-relaxed">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-[#1A1A1A]"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#FF4B26]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/register?plan=${plan.id}&cycle=${billing}`}
                className="mt-auto"
              >
                <Button
                  variant={plan.popular ? "default" : "outline"}
                  className="w-full rounded-full"
                  size="lg"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
