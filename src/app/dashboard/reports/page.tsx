"use client";

import React, { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNPR } from "@/lib/utils";

export default function ReportsPage() {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">
            Financial &amp; Sales Reports
          </h1>
          <p className="text-sm text-slate-500">
            Revenue, gross profit, net profit, and payment method analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCSV} className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="gap-2"
          >
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 no-print">
        <div>
          <label className="text-xs text-slate-500 block mb-1">From</label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-white"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">To</label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Revenue", val: formatNPR(summary.totalRevenue) },
          { label: "Cost of Goods", val: formatNPR(summary.totalCost) },
          { label: "Gross Profit", val: formatNPR(summary.grossProfit) },
          { label: "Expenses", val: formatNPR(summary.totalExpenses) },
          { label: "Net Profit", val: formatNPR(summary.netProfit) },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="mt-1 text-lg font-bold text-[#172554]">
                {item.val}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Methods Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {report?.paymentBreakdown?.length > 0 ? (
            report.paymentBreakdown.map((pm: any) => (
              <div
                key={pm._id}
                className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 text-sm"
              >
                <span className="font-medium text-slate-800">{pm._id}</span>
                <span className="text-slate-500">{pm.count} orders</span>
                <span className="font-semibold text-[#172554]">
                  {formatNPR(pm.total)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-400">
              No payment data for this range.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
