import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import {
  getRequiredPlanForFeature,
  hasFeatureAccess,
  PlanCode,
  PlanFeature,
} from "@/lib/plans";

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

export async function getActiveBusinessPlan(businessId: string) {
  await connectDB();
  const activeSub = await Subscription.findOne({
    businessId,
    status: "ACTIVE",
  })
    .sort({ createdAt: -1 })
    .lean();

  if (!activeSub) {
    return { activeSub: null, plan: null, planCode: null as PlanCode | null };
  }

  const plan = await SubscriptionPlan.findOne({
    code: activeSub.planCode,
  }).lean();

  return {
    activeSub,
    plan,
    planCode: activeSub.planCode as PlanCode,
  };
}

export async function requirePlanFeature(
  businessId: string,
  featureName: PlanFeature,
  featureLabel?: string
): Promise<
  | { allowed: true; planCode: PlanCode; error: null }
  | { allowed: false; planCode: PlanCode | null; error: NextResponse }
> {
  const { activeSub, planCode } = await getActiveBusinessPlan(businessId);

  if (!activeSub || !planCode) {
    return {
      allowed: false,
      planCode: null,
      error: NextResponse.json(
        {
          error: "An active subscription is required to access this feature.",
          upgradeRequired: true,
          requiredPlan: getRequiredPlanForFeature(featureName),
        },
        { status: 403 }
      ),
    };
  }

  if (!hasFeatureAccess(planCode, featureName)) {
    const requiredPlan = getRequiredPlanForFeature(featureName);
    const label = featureLabel || featureName.toLowerCase().replace(/_/g, " ");
    return {
      allowed: false,
      planCode,
      error: NextResponse.json(
        {
          error: `${label} is not included in your ${planCode} plan. Upgrade to ${requiredPlan} or higher to unlock it.`,
          upgradeRequired: true,
          requiredPlan,
          currentPlan: planCode,
        },
        { status: 403 }
      ),
    };
  }

  return { allowed: true, planCode, error: null };
}

export async function checkProductLimit(businessId: string): Promise<{
  allowed: boolean;
  message?: string;
  currentCount?: number;
  maxProducts?: number;
  planCode?: string;
  planName?: string;
}> {
  const { activeSub, plan } = await getActiveBusinessPlan(businessId);
  const currentCount = await Product.countDocuments({
    businessId,
    isActive: true,
  });

  if (!activeSub) {
    return {
      allowed: false,
      currentCount,
      maxProducts: 0,
      message: "Active subscription required to add products.",
    };
  }

  if (!plan) {
    return {
      allowed: true,
      currentCount,
      maxProducts: -1,
      planCode: activeSub.planCode,
    };
  }

  if (plan.maxProducts === -1) {
    return {
      allowed: true,
      currentCount,
      maxProducts: -1,
      planCode: plan.code,
      planName: plan.name,
    };
  }

  if (currentCount >= plan.maxProducts) {
    return {
      allowed: false,
      currentCount,
      maxProducts: plan.maxProducts,
      planCode: plan.code,
      planName: plan.name,
      message: `Your ${plan.name} allows up to ${plan.maxProducts} products. Please upgrade your plan.`,
    };
  }

  return {
    allowed: true,
    currentCount,
    maxProducts: plan.maxProducts,
    planCode: plan.code,
    planName: plan.name,
  };
}

export async function checkUserLimit(businessId: string): Promise<{
  allowed: boolean;
  message?: string;
}> {
  const { activeSub, plan } = await getActiveBusinessPlan(businessId);
  if (!activeSub) {
    return {
      allowed: false,
      message: "Active subscription required to add staff members.",
    };
  }

  if (!plan || plan.maxUsers === -1) {
    return { allowed: true };
  }

  const currentUsers = await User.countDocuments({
    businessId,
    isActive: true,
  });

  if (currentUsers >= plan.maxUsers) {
    return {
      allowed: false,
      message: `Your ${plan.name} allows up to ${plan.maxUsers} user${plan.maxUsers === 1 ? "" : "s"}. Please upgrade your plan.`,
    };
  }

  return { allowed: true };
}
