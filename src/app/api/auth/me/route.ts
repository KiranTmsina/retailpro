import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { withSyncedPlanFeatures } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(session.userId)
    .select("-passwordHash")
    .lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  let business = null;
  let subscription = null;
  let plan = null;
  let activePlanCode: string | null = null;

  if (user.businessId) {
    const [biz, latestSub, activeSub] = await Promise.all([
      Business.findById(user.businessId).lean(),
      Subscription.findOne({ businessId: user.businessId })
        .sort({ createdAt: -1 })
        .lean(),
      Subscription.findOne({
        businessId: user.businessId,
        status: "ACTIVE",
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);
    business = biz;
    subscription = activeSub || latestSub;
    activePlanCode = activeSub?.planCode || null;

    if (subscription?.planCode) {
      const dbPlan = await SubscriptionPlan.findOne({
        code: subscription.planCode,
      }).lean();
      if (dbPlan) {
        plan = withSyncedPlanFeatures(dbPlan);
      }
    }
  }

  return NextResponse.json(
    { user, business, subscription, plan, activePlanCode },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
