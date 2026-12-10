import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Business } from "@/models/Business";
import { User } from "@/models/User";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { Payment } from "@/models/Payment";
import { SupportReport } from "@/models/SupportReport";
import { withSyncedPlanFeatures } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  await connectDB();
  const now = new Date();
  const sevenDaysAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    businesses,
    users,
    plans,
    subscriptions,
    payments,
    unreadReports,
    expiringSoon,
    newSignupsThisWeek,
  ] = await Promise.all([
    Business.find().sort({ createdAt: -1 }).lean(),
    User.find().select("-passwordHash").sort({ createdAt: -1 }).lean(),
    SubscriptionPlan.find().sort({ monthlyPrice: 1 }).lean(),
    Subscription.find().sort({ createdAt: -1 }).lean(),
    Payment.find().sort({ createdAt: -1 }).lean(),
    SupportReport.countDocuments({ status: "OPEN" }),
    Subscription.countDocuments({
      status: "ACTIVE",
      endDate: { $gte: now, $lte: sevenDaysAhead },
    }),
    Business.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
  ]);

  const totalRevenue = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);
  const activeSubscriptions = subscriptions.filter(
    (s) => s.status === "ACTIVE"
  ).length;
  const expiredSubscriptions = subscriptions.filter(
    (s) => s.status === "EXPIRED"
  ).length;

  return NextResponse.json(
    {
      stats: {
        totalBusinesses: businesses.length,
        totalUsers: users.length,
        activeSubscriptions,
        expiredSubscriptions,
        totalRevenue,
      },
      needsAttention: {
        unreadReports,
        expiringSoon,
        newSignupsThisWeek,
      },
      businesses,
      users,
      plans: plans.map(withSyncedPlanFeatures),
      subscriptions,
      payments,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function PATCH(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const { businessId, status } = await req.json();
  if (!businessId || !["ACTIVE", "SUSPENDED"].includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  await connectDB();
  const business = await Business.findByIdAndUpdate(
    businessId,
    { status },
    { new: true }
  );
  return NextResponse.json({ business });
}
