import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { Payment } from "@/models/Payment";
import {
  generateEsewaSignature,
  getAppBaseUrl,
  getEsewaConfig,
} from "@/lib/esewa";
import { withSyncedPlanFeatures } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  await ensureSeeded();

  const [plans, currentSubscription, payments] = await Promise.all([
    SubscriptionPlan.find({ isActive: true }).sort({ monthlyPrice: 1 }).lean(),
    Subscription.findOne({ businessId: ctx.businessId })
      .sort({ createdAt: -1 })
      .lean(),
    Payment.find({ businessId: ctx.businessId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  return NextResponse.json(
    {
      plans: plans.map(withSyncedPlanFeatures),
      currentSubscription,
      payments,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  try {
    const { planCode, billingCycle } = await req.json();
    if (!["BASIC", "STANDARD", "PREMIUM"].includes(planCode)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }
    const cycle = billingCycle === "YEARLY" ? "YEARLY" : "MONTHLY";

    await connectDB();
    await ensureSeeded();

    const plan = await SubscriptionPlan.findOne({ code: planCode }).lean();
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const amount =
      cycle === "YEARLY"
        ? plan.yearlyPrice ?? plan.monthlyPrice * 10
        : plan.monthlyPrice;
    const transactionUuid = `RP-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")}`;

    const subscription = await Subscription.create({
      businessId: ctx.businessId,
      planCode,
      billingCycle: cycle,
      status: "PENDING",
      amount,
    });

    await Payment.create({
      businessId: ctx.businessId,
      subscriptionId: subscription._id,
      transactionUuid,
      planCode,
      billingCycle: cycle,
      amount,
      status: "PENDING",
    });

    const config = getEsewaConfig();
    const originHeader = req.headers.get("origin")?.trim().replace(/\/+$/, "");
    const origin =
      originHeader && !originHeader.includes("0.0.0.0")
        ? originHeader
        : getAppBaseUrl(req);
    const totalAmountStr = amount.toString();
    const signature = generateEsewaSignature(
      totalAmountStr,
      transactionUuid,
      config.merchantCode
    );

    return NextResponse.json({
      esewaUrl: config.paymentUrl,
      formData: {
        amount: totalAmountStr,
        tax_amount: "0",
        total_amount: totalAmountStr,
        transaction_uuid: transactionUuid,
        product_code: config.merchantCode,
        product_service_charge: "0",
        product_delivery_charge: "0",
        success_url: `${origin}/api/payments/esewa/verify`,
        failure_url: `${origin}/api/payments/esewa/failure?uuid=${transactionUuid}`,
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature,
      },
    });
  } catch (err) {
    console.error("Subscription initiate error:", err);
    return NextResponse.json(
      { error: "Failed to initiate eSewa payment" },
      { status: 500 }
    );
  }
}
