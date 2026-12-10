"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export default function AdminPaymentsPage() {
  const { t, td, lang } = useTranslation();
  const [payments, setPayments] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [refunding, setRefunding] = useState(false);

  const loadPayments = async () => {
    const res = await fetch("/api/admin/overview");
    const d = await res.json();
    setPayments(d.payments || []);
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleRefund = async (paymentId: string) => {
    if (!confirm(t("confirmRefund")))
      return;
    setRefunding(true);
    try {
      const res = await fetch(`/api/payments/${paymentId}/refund`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setSelected(data.payment);
        await loadPayments();
      }
    } finally {
      setRefunding(false);
    }
  };

  const getBadgeVariant = (status: string) => {
    if (status === "COMPLETED") return "success";
    if (status === "FAILED" || status === "REFUNDED") return "danger";
    return "warning";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("esewaPayments")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("esewaPaymentsSub")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("transactionUuid")}</TableHead>
                <TableHead>{t("plan")}</TableHead>
                <TableHead>{t("amount")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow
                  key={p._id}
                  onClick={() => setSelected(p)}
                  className="cursor-pointer hover:bg-orange-50/40"
                >
                  <TableCell className="font-mono text-xs">
                    {p.transactionUuid}
                  </TableCell>
                  <TableCell>{td(p.planCode)}</TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(p.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(p.status)}>
                      {td(p.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">
                    {formatDateTime(p.createdAt, lang)}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-gray-400"
                  >
                    {t("noPaymentTransactions")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("transactionDetails")}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-4 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("transactionUuid")}</span>
                <span className="font-mono text-xs font-medium text-[#1A1A1A]">
                  {selected.transactionUuid}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("esewaRefId")}</span>
                <span className="font-mono text-xs text-[#1A1A1A]">
                  {selected.esewaRefId || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("planAndCycle")}</span>
                <span className="font-medium text-[#1A1A1A]">
                  {td(selected.planCode)} ({td(selected.billingCycle)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("amount")}</span>
                <span className="font-bold text-[#1A1A1A]">
                  {formatNPR(selected.amount)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#71717A]">{t("status")}</span>
                <Badge variant={getBadgeVariant(selected.status)}>
                  {td(selected.status)}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">{t("timestamp")}</span>
                <span className="text-xs text-[#71717A]">
                  {formatDateTime(selected.createdAt, lang)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                {t("close")}
              </Button>
              {selected.status !== "REFUNDED" && (
                <Button
                  variant="destructive"
                  disabled={refunding}
                  onClick={() => handleRefund(selected._id)}
                >
                  {refunding ? t("refunding") : t("issueRefund")}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
