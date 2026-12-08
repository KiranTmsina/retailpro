import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";

export async function GET(req: NextRequest) {
  const uuid = req.nextUrl.searchParams.get("uuid");
  if (uuid) {
    await connectDB();
    const payment = await Payment.findOne({ transactionUuid: uuid });
    if (payment && payment.status === "PENDING") {
      payment.status = "FAILED";
      await payment.save();
      await Subscription.findByIdAndUpdate(payment.subscriptionId, {
        status: "FAILED",
      });
    }
  }

  return NextResponse.redirect(
    new URL("/dashboard/subscription?payment=failed", req.url)
  );
}
