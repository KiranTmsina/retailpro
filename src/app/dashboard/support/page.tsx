"use client";

import React, { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

export default function SupportPage() {
  const { t, td, lang } = useTranslation();
  const [reports, setReports] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const loadReports = async () => {
    const res = await fetch("/api/support");
    if (res.ok) {
      const data = await res.json();
      setReports(data.reports || []);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send report");
      } else {
        setSuccess(t("support.successMessage"));
        setSubject("");
        setMessage("");
        await loadReports();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">
          {t("support.title")}
        </h1>
        <p className="text-sm text-[#71717A]">{t("support.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">
              {t("support.sendReportFeedback")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {success && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-[#16A34A]">
                  {success}
                </div>
              )}
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]">
                  {error}
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  {t("support.subject")}
                </label>
                <Input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t("support.subjectPlaceholder")}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  {t("support.message")}
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("support.messagePlaceholder")}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B26]"
                />
              </div>
              <Button type="submit" disabled={sending} className="w-full gap-2">
                <Send className="h-4 w-4" />
                {sending ? t("support.sending") : t("support.submitButton")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">
              {t("support.submittedReports")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("support.colSubject")}</TableHead>
                  <TableHead>{t("support.colMessage")}</TableHead>
                  <TableHead>{t("support.colStatus")}</TableHead>
                  <TableHead>{t("support.colDate")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="font-medium text-[#1A1A1A]">
                      {r.subject}
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-[#71717A]">
                      {r.message}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.status === "RESOLVED" ? "success" : "warning"
                        }
                      >
                        {td(r.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#71717A]">
                      {formatDateTime(r.createdAt, lang)}
                    </TableCell>
                  </TableRow>
                ))}
                {reports.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-8 text-gray-400"
                    >
                      {t("support.empty")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
