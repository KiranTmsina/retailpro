import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Sale } from "@/models/Sale";

export async function GET(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const period = req.nextUrl.searchParams.get("period") || "all";

  await connectDB();
  const query: Record<string, unknown> = { businessId: ctx.businessId };

  const now = new Date();
  if (period === "today") {
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    query.createdAt = { $gte: startOfToday };
  } else if (period === "7days") {
    query.createdAt = {
      $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    };
  } else if (period === "1month") {
    query.createdAt = {
      $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
    };
  }

  const sales = await Sale.find(query)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return NextResponse.json({ sales });
}
