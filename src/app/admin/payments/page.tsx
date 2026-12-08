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

export default function AdminPaymentsPage() {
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
    if (!confirm("Are you sure you want to issue a refund for this transaction?"))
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
        <h1 className="text-2xl font-bold text-[#172554]">eSewa Payments</h1>
        <p className="text-sm text-slate-500">
          Click any transaction row to inspect details or issue a refund
        </p>
      </div>

      <Card>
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
                <TableRow
                  key={p._id}
                  onClick={() => setSelected(p)}
                  className="cursor-pointer hover:bg-blue-50/40"
                >
                  <TableCell className="font-mono text-xs">
                    {p.transactionUuid}
                  </TableCell>
                  <TableCell>{p.planCode}</TableCell>
                  <TableCell className="font-semibold">
                    {formatNPR(p.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(p.status)}>{p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDateTime(p.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-slate-400"
                  >
                    No payment transactions yet.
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
        title="Transaction Details"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction UUID</span>
                <span className="font-mono text-xs font-medium text-slate-900">
                  {selected.transactionUuid}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">eSewa Ref ID</span>
                <span className="font-mono text-xs text-slate-900">
                  {selected.esewaRefId || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Plan &amp; Cycle</span>
                <span className="font-medium text-slate-900">
                  {selected.planCode} ({selected.billingCycle})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-[#172554]">
                  {formatNPR(selected.amount)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Status</span>
                <Badge variant={getBadgeVariant(selected.status)}>
                  {selected.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp</span>
                <span className="text-xs text-slate-600">
                  {formatDateTime(selected.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              {selected.status !== "REFUNDED" && (
                <Button
                  variant="destructive"
                  disabled={refunding}
                  onClick={() => handleRefund(selected._id)}
                >
                  {refunding ? "Refunding..." : "Issue Refund"}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
