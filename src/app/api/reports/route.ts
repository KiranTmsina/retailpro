import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Sale } from "@/models/Sale";
import { Expense } from "@/models/Expense";
import { Purchase } from "@/models/Purchase";

export async function GET(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const startDate = req.nextUrl.searchParams.get("startDate");
  const endDate = req.nextUrl.searchParams.get("endDate");

  await connectDB();
  const bizId = new mongoose.Types.ObjectId(ctx.businessId);

  const dateFilter: Record<string, unknown> = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateFilter.$lte = end;
  }

  const saleMatch: Record<string, unknown> = {
    businessId: bizId,
    status: { $ne: "REFUNDED" },
  };
  const expMatch: Record<string, unknown> = { businessId: bizId };
  const purchaseMatch: Record<string, unknown> = { businessId: bizId };

  if (Object.keys(dateFilter).length > 0) {
    saleMatch.createdAt = dateFilter;
    purchaseMatch.createdAt = dateFilter;
    expMatch.date = dateFilter;
  }

  const [sales, expenses, purchases, paymentBreakdown] = await Promise.all([
    Sale.find(saleMatch).sort({ createdAt: -1 }).lean(),
    Expense.find(expMatch).sort({ date: -1 }).lean(),
    Purchase.find(purchaseMatch).sort({ createdAt: -1 }).lean(),
    Sale.aggregate([
      { $match: saleMatch },
      {
        $group: {
          _id: "$paymentMethod",
          count: { $sum: 1 },
          total: { $sum: "$totalAmount" },
        },
      },
    ]),
  ]);

  const totalRevenue = sales.reduce((s, x) => s + x.totalAmount, 0);
  const totalCost = sales.reduce((s, x) => s + x.totalCost, 0);
  const grossProfit = totalRevenue - totalCost;
  const totalExpenses = expenses.reduce((s, x) => s + x.amount, 0);
  const netProfit = grossProfit - totalExpenses;

  return NextResponse.json({
    summary: {
      totalRevenue,
      totalCost,
      grossProfit,
      totalExpenses,
      netProfit,
      totalSalesCount: sales.length,
      totalPurchasesCount: purchases.length,
    },
    paymentBreakdown,
    sales,
    expenses,
  });
}
