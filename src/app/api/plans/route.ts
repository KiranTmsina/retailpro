import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";

export async function GET() {
  await connectDB();
  await ensureSeeded();
  const plans = await SubscriptionPlan.find({ isActive: true })
    .sort({ monthlyPrice: 1 })
    .lean();
  return NextResponse.json({ plans });
}
