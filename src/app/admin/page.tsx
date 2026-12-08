"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Clock, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatNPR } from "@/lib/utils";

export default function AdminOverviewPage() {
  const [data, setData] = useState<any>(null);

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
        <h1 className="text-2xl font-bold text-[#172554]">System Overview</h1>
        <p className="text-sm text-slate-500">
          Platform-wide metrics across all registered retail businesses
        </p>
      </div>

      {/* Needs Attention Section */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          Needs Attention
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/admin/reports">
            <Card className="border-amber-200 bg-amber-50/40 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-amber-800">
                    Unread Reports
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#172554]">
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
                    Expiring in 7 Days
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#172554]">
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
            <Card className="border-blue-200 bg-blue-50/30 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#2563EB]">
                    New Signups This Week
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#172554]">
                    {attention.newSignupsThisWeek}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-blue-100 text-[#2563EB] flex items-center justify-center">
                  <UserPlus className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Businesses", val: stats.totalBusinesses },
          { label: "Total Users", val: stats.totalUsers },
          { label: "Active Subscriptions", val: stats.activeSubscriptions },
          { label: "Expired Subscriptions", val: stats.expiredSubscriptions },
          { label: "Subscription Revenue", val: formatNPR(stats.totalRevenue) },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="mt-2 text-xl font-bold text-[#172554]">{c.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Registered Businesses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {data?.businesses?.slice(0, 6).map((b: any) => (
            <div
              key={b._id}
              className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 text-sm"
            >
              <div>
                <p className="font-medium text-slate-900">{b.businessName}</p>
                <p className="text-xs text-slate-500">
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
