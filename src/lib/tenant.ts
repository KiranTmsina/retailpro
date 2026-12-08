import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { Product } from "@/models/Product";

export interface AuthContext {
  session: SessionPayload;
  businessId: string;
}

export function isShopOwnerRole(role: string): boolean {
  return role === "SHOP_OWNER" || role === "Owner";
}

export function isCashierRole(role: string): boolean {
  return role === "CASHIER" || role === "Cashier";
}

export async function requireShopAuth(): Promise<
  { ctx: AuthContext; error: null } | { ctx: null; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      ctx: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (session.role === "SUPER_ADMIN") {
    return {
      ctx: null,
      error: NextResponse.json(
        { error: "Use Super Admin portal" },
        { status: 403 }
      ),
    };
  }

  if (!session.businessId) {
    return {
      ctx: null,
      error: NextResponse.json(
        { error: "No business associated with account" },
        { status: 403 }
      ),
    };
  }

  await connectDB();
  const business = await Business.findById(session.businessId).lean();
  if (!business || business.status === "SUSPENDED") {
    return {
      ctx: null,
      error: NextResponse.json(
        { error: "Business is suspended or not found" },
        { status: 403 }
      ),
    };
  }

  return {
    ctx: { session, businessId: session.businessId },
    error: null,
  };
}

export async function requireSuperAdmin(): Promise<
  { session: SessionPayload; error: null } | { session: null; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.role !== "SUPER_ADMIN") {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, error: null };
}

export async function checkProductLimit(businessId: string): Promise<{
  allowed: boolean;
  message?: string;
}> {
  await connectDB();
  const activeSub = await Subscription.findOne({
    businessId,
    status: "ACTIVE",
  })
    .sort({ createdAt: -1 })
    .lean();

  if (!activeSub) {
    return {
      allowed: false,
      message: "Active subscription required to add products.",
    };
  }

  const plan = await SubscriptionPlan.findOne({
    code: activeSub.planCode,
  }).lean();

  if (!plan) return { allowed: true };
  if (plan.maxProducts === -1) return { allowed: true };

  const currentCount = await Product.countDocuments({ businessId });
  if (currentCount >= plan.maxProducts) {
    return {
      allowed: false,
      message: `Your ${plan.name} allows up to ${plan.maxProducts} products. Please upgrade your plan.`,
    };
  }

  return { allowed: true };
}
