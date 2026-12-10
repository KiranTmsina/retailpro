import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { syncPlanFeatures } from "@/lib/plans";

export const dynamic = "force-dynamic";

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
  const existing = await SubscriptionPlan.findOne(filter);

  if (!existing) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const maxStores =
    body.maxStores !== undefined ? Number(body.maxStores) : existing.maxStores;
  const maxUsers =
    body.maxUsers !== undefined ? Number(body.maxUsers) : existing.maxUsers;
  const maxProducts =
    body.maxProducts !== undefined
      ? Number(body.maxProducts)
      : existing.maxProducts;

  const update: Record<string, unknown> = {
    monthlyPrice,
    yearlyPrice,
    maxStores,
    maxUsers,
    maxProducts,
    features: syncPlanFeatures(existing.features, {
      maxStores,
      maxUsers,
      maxProducts,
    }),
  };

  if (body.name?.trim()) update.name = body.name.trim();

  const plan = await SubscriptionPlan.findOneAndUpdate(filter, update, {
    new: true,
  }).lean();

  revalidatePath("/admin/plans");
  revalidatePath("/dashboard/subscription");
  revalidatePath("/pricing");
  revalidatePath("/");

  return NextResponse.json(
    { plan },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
