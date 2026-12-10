"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Check, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNPR, formatDate } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";

function SubscriptionContent() {
  const { t, td, lang } = useTranslation();
  const searchParams = useSearchParams();
  const paymentStatus = searchParams.get("payment");

  const [plans, setPlans] = useState<any[]>([]);
  const [currentSub, setCurrentSub] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">(
    "MONTHLY"
  );
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/subscriptions", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setPlans(data.plans || []);
        setCurrentSub(data.currentSubscription || null);
        setPayments(data.payments || []);
      });
  }, []);

  const handleSubscribe = async (planCode: string) => {
    setLoadingPlan(planCode);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode, billingCycle }),
      });
      const data = await res.json();
      if (data.esewaUrl && data.formData) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = data.esewaUrl;
        Object.entries(data.formData).forEach(([key, val]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(val);
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      }
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("subscription.title")}
          </h1>
          <p className="text-sm text-[#71717A]">
            {t("subscription.subtitle")}
          </p>
        </div>

        <div className="inline-flex rounded-full bg-gray-100 p-1 border border-[#E5E7EB]">
          <button
            onClick={() => setBillingCycle("MONTHLY")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              billingCycle === "MONTHLY"
                ? "bg-white text-[#1A1A1A] shadow-xs"
                : "text-[#71717A]"
            }`}
          >
            {t("subscription.monthly")}
          </button>
          <button
            onClick={() => setBillingCycle("YEARLY")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              billingCycle === "YEARLY"
                ? "bg-white text-[#1A1A1A] shadow-xs"
                : "text-[#71717A]"
            }`}
          >
            {t("subscription.yearlyPromo")}
          </button>
        </div>
      </div>

      {paymentStatus === "success" && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-[#16A34A] font-medium">
          {t("subscription.paymentSuccess")}
        </div>
      )}
      {paymentStatus === "failed" && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-[#DC2626] font-medium">
          {t("subscription.paymentFailed")}
        </div>
      )}

      {currentSub && (
        <Card>
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#71717A] uppercase">
                {t("subscription.currentSubscription")}
              </p>
              <div className="flex items-center gap-2.5">
                <span className="text-xl font-bold text-[#1A1A1A]">
                  {td(currentSub.planCode)} {t("subscription.planSuffix")}
                </span>
                <Badge
                  variant={
                    currentSub.status === "ACTIVE" ? "success" : "warning"
                  }
                >
                  {td(currentSub.status)}
                </Badge>
              </div>
              {currentSub.endDate && (
                <p className="text-xs text-[#71717A]">
                  {t("subscription.validUntil")}{" "}
                  {formatDate(currentSub.endDate, lang)}
                </p>
              )}
            </div>
            <div className="text-sm text-[#71717A]">
              {t("subscription.billing")}{" "}
              <strong>{td(currentSub.billingCycle)}</strong>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const price =
            billingCycle === "YEARLY"
              ? plan.yearlyPrice ?? plan.monthlyPrice * 10
              : plan.monthlyPrice;
          const isCurrentPlan =
            currentSub?.status === "ACTIVE" &&
            currentSub?.planCode === plan.code;

          return (
            <Card
              key={plan.code}
              className={`h-full flex flex-col ${
                isCurrentPlan ? "border-[#FF4B26] ring-1 ring-[#FF4B26]/25" : ""
              }`}
            >
              <CardHeader className="min-h-[124px] flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 min-h-[28px]">
                  <CardTitle className="text-lg">{td(plan.name)}</CardTitle>
                  {isCurrentPlan && (
                    <Badge variant="default" className="bg-[#FF4B26] text-white shrink-0">
                      {t("subscription.active")}
                    </Badge>
                  )}
                </div>
                <p className="text-2xl font-bold text-[#1A1A1A] pt-2">
                  {formatNPR(price)}
                  <span className="text-xs font-normal text-[#71717A]">
                    {billingCycle === "YEARLY"
                      ? t("subscription.per14Months")
                      : t("subscription.perMonth")}
                  </span>
                </p>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col pt-0">
                <ul className="space-y-2 text-sm text-[#71717A] mb-6">
                  {plan.features.map((f: string) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#16A34A] shrink-0" />
                      <span>{td(f)}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleSubscribe(plan.code)}
                  disabled={isCurrentPlan || loadingPlan === plan.code}
                  variant={isCurrentPlan ? "secondary" : "default"}
                  className="w-full gap-2 mt-auto"
                >
                  <CreditCard className="h-4 w-4" />
                  {isCurrentPlan
                    ? t("subscription.currentPlan")
                    : loadingPlan === plan.code
                    ? t("subscription.redirectingEsewa")
                    : t("subscription.upgradePlan")}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("subscription.paymentHistory")}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("subscription.colUuid")}</TableHead>
                <TableHead>{t("subscription.colPlan")}</TableHead>
                <TableHead>{t("subscription.colAmount")}</TableHead>
                <TableHead>{t("subscription.colStatus")}</TableHead>
                <TableHead>{t("subscription.colDate")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="font-mono text-xs">
                    {p.transactionUuid}
                  </TableCell>
                  <TableCell>{td(p.planCode)}</TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(p.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        p.status === "COMPLETED"
                          ? "success"
                          : p.status === "FAILED" || p.status === "REFUNDED"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {td(p.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">
                    {formatDate(p.createdAt, lang)}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-gray-400"
                  >
                    {t("subscription.emptyPayments")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading subscription...</div>}>
      <SubscriptionContent />
    </Suspense>
  );
}
