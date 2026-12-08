"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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

export default function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => res.json())
      .then((d) => setSubs(d.subscriptions || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#172554]">Subscriptions</h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Cycle</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead>End Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subs.map((s) => (
                <TableRow key={s._id}>
                  <TableCell className="font-medium">{s.planCode}</TableCell>
                  <TableCell>{s.billingCycle}</TableCell>
                  <TableCell>{formatNPR(s.amount)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.status === "ACTIVE"
                          ? "success"
                          : s.status === "CANCELLED" || s.status === "EXPIRED"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {s.startDate
                      ? formatDate(s.startDate)
                      : formatDate(s.createdAt)}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {s.endDate ? formatDate(s.endDate) : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
