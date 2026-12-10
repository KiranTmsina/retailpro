"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Clock, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatNPR } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

export default function AdminOverviewPage() {
  const [data, setData] = useState<any>(null);
  const { t } = useLanguage();

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => res.json())
      .then(setData);
  }, []);

  const stats = data?.stats || {
    totalBusinesses: 0,
    totalUsers: 0,
    activeSubscriptions: 0,
    expiredSubscriptions: 0,
    totalRevenue: 0,
  };

  const attention = data?.needsAttention || {
    unreadReports: 0,
    expiringSoon: 0,
    newSignupsThisWeek: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("systemOverview")}</h1>
        <p className="text-sm text-[#71717A]">
          {t("platformMetricsSub")}
        </p>
      </div>

      {/* Needs Attention Section */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
          {t("needsAttention")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/admin/reports">
            <Card className="border-amber-200 bg-amber-50/40 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-amber-800">
                    {t("unreadReports")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#1A1A1A]">
                    {attention.unreadReports}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/subscriptions">
            <Card className="border-red-200 bg-red-50/30 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#DC2626]">
                    {t("expiringIn7Days")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#1A1A1A]">
                    {attention.expiringSoon}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-red-100 text-[#DC2626] flex items-center justify-center">
                  <Clock className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/businesses">
            <Card className="border-orange-200 bg-orange-50/40 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#FF4B26]">
                    {t("newSignupsThisWeek")}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#1A1A1A]">
                    {attention.newSignupsThisWeek}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-orange-100 text-[#FF4B26] flex items-center justify-center">
                  <UserPlus className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: t("totalBusinesses"), val: stats.totalBusinesses },
          { label: t("totalUsers"), val: stats.totalUsers },
          { label: t("activeSubscriptions"), val: stats.activeSubscriptions },
          { label: t("expiredSubscriptions"), val: stats.expiredSubscriptions },
          { label: t("subscriptionRevenue"), val: formatNPR(stats.totalRevenue) },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#71717A]">{c.label}</p>
              <p className="mt-2 text-xl font-bold text-[#1A1A1A]">{c.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("recentRegisteredBusinesses")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {data?.businesses?.slice(0, 6).map((b: any) => (
            <div
              key={b._id}
              className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0 text-sm"
            >
              <div>
                <p className="font-medium text-[#1A1A1A]">{b.businessName}</p>
                <p className="text-xs text-[#71717A]">
                  {b.ownerName} • {b.email}
                </p>
              </div>
              <Badge variant={b.status === "ACTIVE" ? "success" : "danger"}>
                {b.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
