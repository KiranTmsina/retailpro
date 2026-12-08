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

function SubscriptionContent() {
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
    fetch("/api/subscriptions")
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
          <h1 className="text-2xl font-bold text-[#172554]">
            Subscription &amp; eSewa Billing
          </h1>
          <p className="text-sm text-slate-500">
            Manage your RetailPro plan and view eSewa payment history
          </p>
        </div>

        <div className="inline-flex rounded-full bg-slate-100 p-1 border border-slate-200">
          <button
            onClick={() => setBillingCycle("MONTHLY")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              billingCycle === "MONTHLY"
                ? "bg-white text-[#172554] shadow-xs"
                : "text-slate-600"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("YEARLY")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              billingCycle === "YEARLY"
                ? "bg-white text-[#172554] shadow-xs"
                : "text-slate-600"
            }`}
          >
            Yearly (12 + 2 Months Free)
          </button>
        </div>
      </div>

      {paymentStatus === "success" && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-[#16A34A] font-medium">
          eSewa payment verified! Your subscription is now Active.
        </div>
      )}
      {paymentStatus === "failed" && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-[#DC2626] font-medium">
          Payment was cancelled or could not be verified. Please try again.
        </div>
      )}

      {currentSub && (
        <Card>
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 uppercase">
                Current Subscription
              </p>
              <div className="flex items-center gap-2.5">
                <span className="text-xl font-bold text-[#172554]">
                  {currentSub.planCode} Plan
                </span>
                <Badge
                  variant={
                    currentSub.status === "ACTIVE" ? "success" : "warning"
                  }
                >
                  {currentSub.status}
                </Badge>
              </div>
              {currentSub.endDate && (
                <p className="text-xs text-slate-500">
                  Valid until {formatDate(currentSub.endDate)}
                </p>
              )}
            </div>
            <div className="text-sm text-slate-600">
              Billing: <strong>{currentSub.billingCycle}</strong>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const price =
            billingCycle === "YEARLY"
              ? plan.monthlyPrice * 10
              : plan.monthlyPrice;
          const isCurrentPlan =
            currentSub?.status === "ACTIVE" &&
            currentSub?.planCode === plan.code;

          return (
            <Card
              key={plan.code}
              className={`flex flex-col justify-between ${
                isCurrentPlan ? "border-[#2563EB] ring-1 ring-[#2563EB]/25" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {isCurrentPlan && (
                    <Badge variant="default" className="bg-[#2563EB] text-white">
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-2xl font-bold text-[#172554] pt-2">
                  {formatNPR(price)}
                  <span className="text-xs font-normal text-slate-500">
                    /{billingCycle === "YEARLY" ? "14 months" : "month"}
                  </span>
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm text-slate-600">
                  {plan.features.map((f: string) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#16A34A] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleSubscribe(plan.code)}
                  disabled={isCurrentPlan || loadingPlan === plan.code}
                  variant={isCurrentPlan ? "secondary" : "default"}
                  className="w-full gap-2"
                >
                  <CreditCard className="h-4 w-4" />
                  {isCurrentPlan
                    ? "Current Plan"
                    : loadingPlan === plan.code
                    ? "Redirecting to eSewa..."
                    : "Upgrade Plan"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction UUID</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="font-mono text-xs">
                    {p.transactionUuid}
                  </TableCell>
                  <TableCell>{p.planCode}</TableCell>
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
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDate(p.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-slate-400"
                  >
                    No payment records yet.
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
