"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";

export default function AdminReportsPage() {
  const { t, td, lang } = useTranslation();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reports");
      const data = await res.json();
      setReports(data.reports || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const markResolved = async (reportId: string) => {
    await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status: "RESOLVED" }),
    });
    loadReports();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("tenantReports")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("tenantReportsSub")}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("tenantName")}</TableHead>
                <TableHead>{t("subject")}</TableHead>
                <TableHead>{t("message")}</TableHead>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead className="text-right">{t("action")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((r) => (
                <TableRow key={r._id}>
                  <TableCell className="font-medium text-[#1A1A1A]">
                    {r.tenantName}
                  </TableCell>
                  <TableCell className="font-medium">{r.subject}</TableCell>
                  <TableCell className="max-w-xs truncate text-[#71717A]">
                    {r.message}
                  </TableCell>
                  <TableCell className="text-xs text-[#71717A] whitespace-nowrap">
                    {formatDateTime(r.createdAt, lang)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={r.status === "RESOLVED" ? "success" : "warning"}
                    >
                      {td(r.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {r.status !== "RESOLVED" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markResolved(r._id)}
                      >
                        {t("markResolved")}
                      </Button>
                    ) : (
                      <span className="text-xs text-gray-400">
                        {t("resolved")}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && reports.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-10 text-gray-400"
                  >
                    {t("noTenantReports")}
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
