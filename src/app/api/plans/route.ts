import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { withSyncedPlanFeatures } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  await connectDB();
  await ensureSeeded();
  const rawPlans = await SubscriptionPlan.find({ isActive: true })
    .sort({ monthlyPrice: 1 })
    .lean();
  const plans = rawPlans.map(withSyncedPlanFeatures);
  return NextResponse.json(
    { plans },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
