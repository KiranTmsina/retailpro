import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { getNptDateRanges } from "@/lib/date-utils";
import { Sale } from "@/models/Sale";
import { Product } from "@/models/Product";
import { Customer } from "@/models/Customer";
import { Expense } from "@/models/Expense";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  const bizId = new mongoose.Types.ObjectId(ctx.businessId);
  const { startOfToday, endOfToday, startOfMonth, endOfMonth, sevenDaysAgo } =
    getNptDateRanges();

  await Sale.updateMany(
    { businessId: bizId, status: { $exists: false } },
    { $set: { status: "COMPLETED" } }
  );

  const [
    salesOverallAgg,
    salesMonthAgg,
    salesTodayAgg,
    totalProducts,
    totalCustomers,
    monthlyExpensesAgg,
    recentTransactions,
    lowStockProducts,
    topSellingProducts,
    salesChartRaw,
  ] = await Promise.all([
    Sale.aggregate([
      { $match: { businessId: bizId, status: "COMPLETED" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalCost: { $sum: "$totalCost" },
          totalSales: { $sum: 1 },
        },
      },
    ]),
    Sale.aggregate([
      {
        $match: {
          businessId: bizId,
          status: "COMPLETED",
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: null,
          monthlyRevenue: { $sum: "$totalAmount" },
        },
      },
    ]),
    Sale.aggregate([
      {
        $match: {
          businessId: bizId,
          status: "COMPLETED",
          createdAt: { $gte: startOfToday, $lte: endOfToday },
        },
      },
      {
        $group: {
          _id: null,
          todaysRevenue: { $sum: "$totalAmount" },
          todaysSales: { $sum: 1 },
        },
      },
    ]),
    Product.countDocuments({ businessId: bizId, isActive: true }),
    Customer.countDocuments({ businessId: bizId }),
    Expense.aggregate([
      {
        $match: {
          businessId: bizId,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: null, totalExpenses: { $sum: "$amount" } } },
    ]),
    Sale.find({ businessId: bizId }).sort({ createdAt: -1 }).limit(6).lean(),
    Product.find({
      businessId: bizId,
      isActive: true,
      $expr: { $lte: ["$quantity", "$minStock"] },
    })
      .sort({ quantity: 1 })
      .limit(6)
      .lean(),
    Sale.aggregate([
      { $match: { businessId: bizId, status: "COMPLETED" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.productName" },
          totalQty: { $sum: "$items.quantity" },
          totalRevenue: { $sum: "$items.total" },
        },
      },
      { $sort: { totalQty: -1 } },
      { $limit: 5 },
    ]),
    Sale.aggregate([
      {
        $match: {
          businessId: bizId,
          status: "COMPLETED",
          createdAt: { $gte: sevenDaysAgo, $lte: endOfToday },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "+05:45",
            },
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const totalRevenue = salesOverallAgg[0]?.totalRevenue || 0;
  const totalCost = salesOverallAgg[0]?.totalCost || 0;
  const totalSales = salesOverallAgg[0]?.totalSales || 0;
  const monthlyRevenue = salesMonthAgg[0]?.monthlyRevenue || 0;
  const todaysSales = salesTodayAgg[0]?.todaysSales || 0;
  const todaysRevenue = salesTodayAgg[0]?.todaysRevenue || 0;
  const totalExpenses = monthlyExpensesAgg[0]?.totalExpenses || 0;
  const estimatedProfit = totalRevenue - totalCost - totalExpenses;

  return NextResponse.json({
    stats: {
      totalRevenue,
      monthlyRevenue,
      todaysSales,
      todaysRevenue,
      totalSales,
      totalProducts,
      totalCustomers,
      totalExpenses,
      estimatedProfit,
    },
    recentTransactions,
    lowStockProducts,
    topSellingProducts,
    salesChart: salesChartRaw.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    })),
  });
}
