"use client";

import React, { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNPR } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function ReportsPage() {
  const { t, td } = useTranslation();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState<any>(null);

  const loadReport = async () => {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const res = await fetch(`/api/reports?${params.toString()}`, {
      cache: "no-store",
    });
    const data = await res.json();
    setReport(data);
  };

  useEffect(() => {
    loadReport();
  }, [startDate, endDate]);

  const exportCSV = () => {
    if (!report?.sales) return;
    const rows = [
      ["Invoice", "Customer", "Payment Method", "Total Amount", "Date"],
      ...report.sales.map((s: any) => [
        s.invoiceNumber,
        s.customerName || "Walk-in",
        s.paymentMethod,
        s.totalAmount,
        new Date(s.createdAt).toISOString(),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `retailpro-sales-report.csv`;
    a.click();
  };

  const summary = report?.summary || {
    totalRevenue: 0,
    totalCost: 0,
    grossProfit: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalSalesCount: 0,
  };
  const access = report?.access || {
    advancedReports: true,
    reportExports: true,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {t("reports.title")}
          </h1>
          <p className="text-sm text-[#71717A]">{t("reports.subtitle")}</p>
        </div>
        {access.reportExports && (
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={exportCSV} className="gap-2">
              <Download className="h-4 w-4" />
              {t("reports.exportCsv")}
            </Button>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              {t("reports.printPdf")}
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 no-print">
        <div>
          <label className="text-xs text-[#71717A] block mb-1">
            {t("reports.from")}
          </label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-white"
          />
        </div>
        <div>
          <label className="text-xs text-[#71717A] block mb-1">
            {t("reports.to")}
          </label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-white"
          />
        </div>
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          access.advancedReports ? "lg:grid-cols-5" : "lg:grid-cols-2"
        } gap-4`}
      >
        {(access.advancedReports
          ? [
              {
                label: t("reports.totalRevenue"),
                val: formatNPR(summary.totalRevenue),
              },
              {
                label: t("reports.costOfGoods"),
                val: formatNPR(summary.totalCost),
              },
              {
                label: t("reports.grossProfit"),
                val: formatNPR(summary.grossProfit),
              },
              {
                label: t("reports.expenses"),
                val: formatNPR(summary.totalExpenses),
              },
              {
                label: t("reports.netProfit"),
                val: formatNPR(summary.netProfit),
              },
            ]
          : [
              {
                label: t("reports.totalRevenue"),
                val: formatNPR(summary.totalRevenue),
              },
              {
                label: t("reports.orders"),
                val: String(summary.totalSalesCount),
              },
            ]
        ).map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <p className="text-xs text-[#71717A]">{item.label}</p>
              <p className="mt-1 text-lg font-bold text-[#1A1A1A]">
                {item.val}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!access.advancedReports && (
        <UpgradePrompt
          title="Advanced Profit & Expense Reports"
          description="Your Basic Plan includes basic sales reports. Upgrade to Standard or Premium to unlock Cost of Goods, Gross Profit, Expenses, and Net Profit analytics."
        />
      )}

      {access.advancedReports && !access.reportExports && (
        <UpgradePrompt
          title="CSV & PDF Report Exports"
          description="Upgrade to the Premium Plan to unlock CSV and PDF report exports and advanced analytics."
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("reports.paymentBreakdownTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {report?.paymentBreakdown?.length > 0 ? (
            report.paymentBreakdown.map((pm: any) => (
              <div
                key={pm._id}
                className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0 text-sm"
              >
                <span className="font-medium text-[#1A1A1A]">
                  {td(pm._id)}
                </span>
                <span className="text-[#71717A]">
                  {pm.count} {t("reports.orders")}
                </span>
                <span className="font-semibold text-[#1A1A1A]">
                  {formatNPR(pm.total)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400">{t("reports.empty")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
