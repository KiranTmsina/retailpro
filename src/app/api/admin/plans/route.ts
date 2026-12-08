import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";

export async function PUT(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const body = await req.json();
  if (!body._id && !body.code) {
    return NextResponse.json(
      { error: "Plan ID or code is required" },
      { status: 400 }
    );
  }

  const monthlyPrice = Number(body.monthlyPrice);
  const yearlyPrice = Number(body.yearlyPrice);
  if (
    isNaN(monthlyPrice) ||
    monthlyPrice < 0 ||
    isNaN(yearlyPrice) ||
    yearlyPrice < 0
  ) {
    return NextResponse.json(
      { error: "Monthly and yearly prices must be valid non-negative numbers" },
      { status: 400 }
    );
  }

  await connectDB();
  const filter = body._id ? { _id: body._id } : { code: body.code };
  const update: Record<string, unknown> = {
    monthlyPrice,
    yearlyPrice,
  };

  if (body.name?.trim()) update.name = body.name.trim();
  if (body.maxStores !== undefined) update.maxStores = Number(body.maxStores);
  if (body.maxUsers !== undefined) update.maxUsers = Number(body.maxUsers);
  if (body.maxProducts !== undefined)
    update.maxProducts = Number(body.maxProducts);

  const plan = await SubscriptionPlan.findOneAndUpdate(filter, update, {
    new: true,
  }).lean();

  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  return NextResponse.json({ plan });
}
