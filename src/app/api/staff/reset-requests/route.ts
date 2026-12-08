import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { ResetRequest } from "@/models/ResetRequest";
import { User } from "@/models/User";

function isOwner(role: string) {
  return role === "Owner" || role === "SHOP_OWNER";
}

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isOwner(ctx.session.role)) {
    return NextResponse.json({ requests: [] });
  }

  await connectDB();
  const requests = await ResetRequest.find({
    businessId: ctx.businessId,
    status: "PENDING",
  })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isOwner(ctx.session.role)) {
    return NextResponse.json(
      { error: "Only Owners can approve password reset requests" },
      { status: 403 }
    );
  }

  const { requestId } = await req.json();
  if (!requestId) {
    return NextResponse.json(
      { error: "Request ID is required" },
      { status: 400 }
    );
  }

  await connectDB();
  const resetReq = await ResetRequest.findOne({
    _id: requestId,
    businessId: ctx.businessId,
    status: "PENDING",
  });

  if (!resetReq) {
    return NextResponse.json(
      { error: "Pending reset request not found" },
      { status: 404 }
    );
  }

  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  const tempPassword = `Rp@${randomPart}`;
  const passwordHash = await hashPassword(tempPassword);

  await User.findOneAndUpdate(
    { _id: resetReq.staffId, businessId: ctx.businessId },
    {
      passwordHash,
      requirePasswordChange: true,
    }
  );

  resetReq.status = "APPROVED";
  resetReq.approvedAt = new Date();
  await resetReq.save();

  return NextResponse.json({
    tempPassword,
    staffName: resetReq.staffName,
    staffUsername: resetReq.staffUsername,
  });
}
