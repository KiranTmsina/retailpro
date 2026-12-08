import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Payment ID required" }, { status: 400 });
  }

  await connectDB();
  const payment = await Payment.findById(id);
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  if (payment.status === "REFUNDED") {
    return NextResponse.json(
      { error: "Payment is already refunded" },
      { status: 400 }
    );
  }

  payment.status = "REFUNDED";
  payment.refundedAt = new Date();
  await payment.save();

  if (payment.subscriptionId) {
    await Subscription.findByIdAndUpdate(payment.subscriptionId, {
      status: "CANCELLED",
    });
  }

  return NextResponse.json({ payment });
}
