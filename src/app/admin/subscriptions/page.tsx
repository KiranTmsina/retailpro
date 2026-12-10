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
import { useTranslation } from "@/components/language-provider";

export default function AdminSubscriptionsPage() {
  const { t, td, lang } = useTranslation();
  const [subs, setSubs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => res.json())
      .then((d) => setSubs(d.subscriptions || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1A1A1A]">
        {t("admin.subscriptionsTitle")}
      </h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.colPlan")}</TableHead>
                <TableHead>{t("admin.colCycle")}</TableHead>
                <TableHead>{t("admin.colAmount")}</TableHead>
                <TableHead>{t("admin.colStatus")}</TableHead>
                <TableHead>{t("admin.colJoinedDate")}</TableHead>
                <TableHead>{t("admin.colEndDate")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subs.map((s) => (
                <TableRow key={s._id}>
                  <TableCell className="font-medium">{td(s.planCode)}</TableCell>
                  <TableCell>{td(s.billingCycle)}</TableCell>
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
                      {td(s.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">
                    {s.startDate
                      ? formatDate(s.startDate, lang)
                      : formatDate(s.createdAt, lang)}
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A]">
                    {s.endDate ? formatDate(s.endDate, lang) : "-"}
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
