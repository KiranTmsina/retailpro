"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  DollarSign,
  Package,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatNPR, formatDateTime } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

interface DashboardData {
  stats: {
    totalRevenue: number;
    monthlyRevenue?: number;
    todaysSales?: number;
    todaysRevenue?: number;
    totalSales: number;
    totalProducts: number;
    totalCustomers: number;
    totalExpenses: number;
    estimatedProfit: number;
  };
  recentTransactions: Array<{
    _id: string;
    invoiceNumber: string;
    customerName?: string;
    totalAmount: number;
    paymentMethod: string;
    createdAt: string;
  }>;
  lowStockProducts: Array<{
    _id: string;
    name: string;
    sku: string;
    quantity: number;
    minStock: number;
  }>;
  topSellingProducts: Array<{
    _id: string;
    name: string;
    totalQty: number;
    totalRevenue: number;
  }>;
  salesChart: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { t, lang } = useLanguage();

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((res) => res.json())
      .then((d) => {
        if (d?.stats) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-white border border-[#E5E7EB] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    totalRevenue: 0,
    monthlyRevenue: 0,
    todaysSales: 0,
    todaysRevenue: 0,
    totalSales: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalExpenses: 0,
    estimatedProfit: 0,
  };

  const statCards = [
    {
      label: t("totalRevenue"),
      value: formatNPR(stats.totalRevenue),
      sub: `This month: ${formatNPR(stats.monthlyRevenue || 0)}`,
      icon: DollarSign,
      color: "text-[#FF4B26] bg-orange-50",
    },
    {
      label: t("totalSales"),
      value: stats.totalSales.toString(),
      sub: `Today: ${stats.todaysSales || 0} (${formatNPR(stats.todaysRevenue || 0)})`,
      icon: Receipt,
      color: "text-[#1A1A1A] bg-gray-100",
    },
    {
      label: t("totalProducts"),
      value: stats.totalProducts.toString(),
      sub: "Active unique SKUs",
      icon: Package,
      color: "text-[#FF4B26] bg-orange-50",
    },
    {
      label: t("totalCustomers"),
      value: stats.totalCustomers.toString(),
      sub: "Registered store customers",
      icon: Users,
      color: "text-[#1A1A1A] bg-gray-100",
    },
    {
      label: t("expensesThisMonth"),
      value: formatNPR(stats.totalExpenses),
      sub: "Current month total",
      icon: Wallet,
      color: "text-[#DC2626] bg-red-50",
    },
    {
      label: t("estimatedProfit"),
      value: formatNPR(stats.estimatedProfit),
      sub: "Revenue - COGS - Month Exp",
      icon: TrendingUp,
      color:
        stats.estimatedProfit >= 0
          ? "text-[#16A34A] bg-emerald-50"
          : "text-[#DC2626] bg-red-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">{t("dashboard")}</h1>
          <p className="text-sm text-[#71717A]">
            {t("dashboardSub")}
          </p>
        </div>

        <Link href="/dashboard/pos">
          <Button className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            {t("openPos")}
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#71717A] uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#1A1A1A]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">{card.sub}</p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              {t("salesOverview7Days")}
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data?.salesChart && data.salesChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.salesChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="revenue"
                    fill="#FF4B26"
                    radius={[6, 6, 0, 0]}
                    name="Revenue (NPR)"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                No sales data yet. Complete a sale in POS to see analytics.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              {t("lowStockAlerts")}
            </CardTitle>
            <Link
              href="/dashboard/inventory"
              className="text-xs text-[#FF4B26] hover:underline"
            >
              {t("manage")}
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.lowStockProducts && data.lowStockProducts.length > 0 ? (
              data.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1A1A1A] truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-[#71717A]">SKU: {p.sku}</p>
                  </div>
                  <Badge variant="danger">{p.quantity} left</Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 py-8 text-center">
                All products are well stocked.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions + Top Selling */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{t("recentTransactions")}</CardTitle>
            <Link
              href="/dashboard/sales"
              className="text-xs text-[#FF4B26] hover:underline"
            >
              {t("viewAll")}
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("invoice")}</TableHead>
                  <TableHead>{t("customer")}</TableHead>
                  <TableHead>{t("method")}</TableHead>
                  <TableHead>{t("amount")}</TableHead>
                  <TableHead>{t("date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.recentTransactions &&
                data.recentTransactions.length > 0 ? (
                  data.recentTransactions.map((tx) => (
                    <TableRow key={tx._id}>
                      <TableCell className="font-medium text-[#1A1A1A]">
                        {tx.invoiceNumber}
                      </TableCell>
                      <TableCell>{tx.customerName || "Walk-in"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tx.paymentMethod}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatNPR(tx.totalAmount)}
                      </TableCell>
                      <TableCell className="text-xs text-[#71717A]">
                        {formatDateTime(tx.createdAt, lang)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-gray-400 py-8"
                    >
                      No transactions recorded yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("topSellingProducts")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.topSellingProducts && data.topSellingProducts.length > 0 ? (
              data.topSellingProducts.map((tp) => (
                <div
                  key={tp._id}
                  className="flex items-center justify-between border-b border-gray-100 pb-2.5 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1A1A1A]">
                      {tp.name}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {tp.totalQty} units sold
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#1A1A1A]">
                    {formatNPR(tp.totalRevenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 py-8 text-center">
                No product sales yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
