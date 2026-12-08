import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth, isShopOwnerRole } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Business } from "@/models/Business";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  const business = await Business.findById(ctx.businessId).lean();
  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  return NextResponse.json({ business });
}

export async function PUT(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isShopOwnerRole(ctx.session.role)) {
    return NextResponse.json(
      { error: "Only Shop Owners can modify settings" },
      { status: 403 }
    );
  }

  const body = await req.json();
  await connectDB();
  const business = await Business.findById(ctx.businessId);
  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  if (body.action === "UPDATE_BRANDING") {
    if (typeof body.customName === "string") {
      business.customName = body.customName.trim();
    }
    if (typeof body.logoUrl === "string") {
      business.logoUrl = body.logoUrl;
    }
    await business.save();
    return NextResponse.json({ business });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
