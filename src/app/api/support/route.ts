import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { SupportReport } from "@/models/SupportReport";
import { Business } from "@/models/Business";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  // Only show reports/feedback created by this specific sender
  const reports = await SupportReport.find({
    businessId: ctx.businessId,
    senderId: ctx.session.userId,
  })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const { subject, message } = await req.json();
  if (!subject?.trim() || !message?.trim()) {
    return NextResponse.json(
      { error: "Subject and message are required" },
      { status: 400 }
    );
  }

  await connectDB();
  const business = await Business.findById(ctx.businessId).lean();
  const report = await SupportReport.create({
    businessId: ctx.businessId,
    senderId: ctx.session.userId,
    senderName: ctx.session.name,
    tenantName: business?.customName || business?.businessName || "Tenant",
    subject: subject.trim(),
    message: message.trim(),
    status: "OPEN",
  });

  return NextResponse.json({ report }, { status: 201 });
}
