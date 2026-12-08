import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin, requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { SupportReport } from "@/models/SupportReport";
import { Business } from "@/models/Business";

export async function GET() {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  await connectDB();
  const reports = await SupportReport.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ reports });
}

export async function PATCH(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const { reportId, status } = await req.json();
  if (!reportId || !["OPEN", "RESOLVED"].includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  await connectDB();
  const report = await SupportReport.findByIdAndUpdate(
    reportId,
    { status },
    { new: true }
  ).lean();

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ report });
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
