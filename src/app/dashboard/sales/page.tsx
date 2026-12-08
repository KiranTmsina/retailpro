"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNPR, formatDateTime } from "@/lib/utils";

const filterOptions = [
  { key: "all", label: "All Time" },
  { key: "today", label: "Today" },
  { key: "7days", label: "Last 7 Days" },
  { key: "1month", label: "Last 1 Month" },
];

export default function SalesPage() {
  const [sales, setSales] = useState<any[]>([]);
  const [period, setPeriod] = useState("all");
  const [selectedSale, setSelectedSale] = useState<any | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refunding, setRefunding] = useState(false);
  const [error, setError] = useState("");

  const loadSales = async (p = period) => {
    const res = await fetch(`/api/sales?period=${p}`);
    const d = await res.json();
    setSales(d.sales || []);
  };

  useEffect(() => {
    loadSales(period);
  }, [period]);

  const handleRefund = async () => {
    if (!selectedSale) return;
    if (
      !confirm(
        `Issue full refund for ${selectedSale.invoiceNumber} and restore stock?`
      )
    )
      return;

    setRefunding(true);
    setError("");
    try {
      const res = await fetch(`/api/sales/${selectedSale._id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: refundReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to issue refund");
      } else {
        setSelectedSale(data.sale);
        setRefundReason("");
        await loadSales(period);
      }
    } finally {
      setRefunding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">Sales History</h1>
          <p className="text-sm text-slate-500">
            Filter sales by date range or click a row to view details and issue
            refunds
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                period === opt.key
                  ? "bg-white text-[#172554] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((s) => (
                <TableRow
                  key={s._id}
                  onClick={() => {
                    setError("");
                    setSelectedSale(s);
                  }}
                  className="cursor-pointer hover:bg-blue-50/40"
                >
                  <TableCell className="font-semibold text-[#172554]">
                    {s.invoiceNumber}
                  </TableCell>
                  <TableCell>{s.customerName || "Walk-in"}</TableCell>
                  <TableCell>{s.items?.length || 0} items</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{s.paymentMethod}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.status === "REFUNDED" ? "danger" : "success"
                      }
                    >
                      {s.status || "COMPLETED"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(s.totalAmount)}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDateTime(s.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
              {sales.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-10 text-slate-400"
                  >
                    No sales recorded for this period.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal
        open={!!selectedSale}
        onClose={() => setSelectedSale(null)}
        title="Invoice & Refund Details"
      >
        {selectedSale && (
          <div className="space-y-4 text-sm">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {error}
              </div>
            )}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#172554]">
                  {selectedSale.invoiceNumber}
                </span>
                <Badge
                  variant={
                    selectedSale.status === "REFUNDED" ? "danger" : "success"
                  }
                >
                  {selectedSale.status || "COMPLETED"}
                </Badge>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Customer: {selectedSale.customerName || "Walk-in"}</span>
                <span>{formatDateTime(selectedSale.createdAt)}</span>
              </div>
              {selectedSale.status === "REFUNDED" && selectedSale.refundReason && (
                <p className="text-xs text-[#DC2626]">
                  Refund Reason: {selectedSale.refundReason}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              {selectedSale.items?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs border-b border-slate-100 pb-1.5"
                >
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <span className="font-medium">{formatNPR(item.total)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-[#172554] pt-2">
                <span>Total Amount</span>
                <span>{formatNPR(selectedSale.totalAmount)}</span>
              </div>
            </div>

            {selectedSale.status !== "REFUNDED" && (
              <div className="space-y-3 border-t border-slate-200 pt-3">
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-1">
                    Refund Reason (Optional)
                  </label>
                  <Input
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="e.g. Damaged item / Customer return"
                  />
                </div>
                <Button
                  variant="destructive"
                  disabled={refunding}
                  onClick={handleRefund}
                  className="w-full gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  {refunding ? "Processing Refund..." : "Issue Refund & Restore Stock"}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
