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
import { useTranslation } from "@/components/language-provider";

const filterOptions = [
  { key: "all", labelKey: "sales.filterAll" },
  { key: "today", labelKey: "sales.filterToday" },
  { key: "7days", labelKey: "sales.filter7Days" },
  { key: "1month", labelKey: "sales.filter1Month" },
];

export default function SalesPage() {
  const { t, td, lang } = useTranslation();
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
        t("sales.confirmRefund").replace("{invoice}", selectedSale.invoiceNumber)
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
          <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("sales.title")}</h1>
          <p className="text-sm text-[#71717A]">{t("sales.subtitle")}</p>
        </div>

        <div className="inline-flex rounded-xl bg-gray-100 p-1 border border-[#E5E7EB] self-start">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                period === opt.key
                  ? "bg-white text-[#1A1A1A] shadow-xs"
                  : "text-[#71717A] hover:text-[#1A1A1A]"
              }`}
            >
              {t(opt.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("sales.colInvoice")}</TableHead>
                <TableHead>{t("sales.colCustomer")}</TableHead>
                <TableHead>{t("sales.colItems")}</TableHead>
                <TableHead>{t("sales.colMethod")}</TableHead>
                <TableHead>{t("sales.colStatus")}</TableHead>
                <TableHead>{t("sales.colTotal")}</TableHead>
                <TableHead>{t("sales.colDate")}</TableHead>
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
                  className="cursor-pointer hover:bg-orange-50/40"
                >
                  <TableCell className="font-semibold text-[#1A1A1A]">
                    {s.invoiceNumber}
                  </TableCell>
                  <TableCell>{s.customerName || t("sales.walkIn")}</TableCell>
                  <TableCell>
                    {s.items?.length || 0} {t("common.items")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{td(s.paymentMethod)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.status === "REFUNDED" ? "danger" : "success"
                      }
                    >
                      {td(s.status || "COMPLETED")}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(s.totalAmount)}
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">
                    {formatDateTime(s.createdAt, lang)}
                  </TableCell>
                </TableRow>
              ))}
              {sales.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-10 text-gray-400"
                  >
                    {t("sales.empty")}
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
        title={t("sales.modalTitle")}
      >
        {selectedSale && (
          <div className="space-y-4 text-sm">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                {error}
              </div>
            )}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#1A1A1A]">
                  {selectedSale.invoiceNumber}
                </span>
                <Badge
                  variant={
                    selectedSale.status === "REFUNDED" ? "danger" : "success"
                  }
                >
                  {td(selectedSale.status || "COMPLETED")}
                </Badge>
              </div>
              <div className="flex justify-between text-xs text-[#71717A]">
                <span>
                  {t("sales.customerLabel")}:{" "}
                  {selectedSale.customerName || t("sales.walkIn")}
                </span>
                <span>{formatDateTime(selectedSale.createdAt, lang)}</span>
              </div>
              {selectedSale.status === "REFUNDED" && selectedSale.refundReason && (
                <p className="text-xs text-[#DC2626]">
                  {t("sales.refundReasonLabel")} {selectedSale.refundReason}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              {selectedSale.items?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs border-b border-gray-100 pb-1.5"
                >
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <span className="font-medium">{formatNPR(item.total)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-[#1A1A1A] pt-2">
                <span>{t("sales.totalAmount")}</span>
                <span>{formatNPR(selectedSale.totalAmount)}</span>
              </div>
            </div>

            {selectedSale.status !== "REFUNDED" && (
              <div className="space-y-3 border-t border-[#E5E7EB] pt-3">
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">
                    {t("sales.refundReasonOptional")}
                  </label>
                  <Input
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder={t("sales.refundPlaceholder")}
                  />
                </div>
                <Button
                  variant="destructive"
                  disabled={refunding}
                  onClick={handleRefund}
                  className="w-full gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  {refunding
                    ? t("sales.processingRefund")
                    : t("sales.issueRefundRestore")}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
