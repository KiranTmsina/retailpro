import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";
import { User } from "@/models/User";
import { getEsewaConfig, verifyEsewaTransaction } from "@/lib/esewa";
import { sendPaymentConfirmationEmail } from "@/lib/mail";

export async function GET(req: NextRequest) {
  const encodedData = req.nextUrl.searchParams.get("data");
  if (!encodedData) {
    return NextResponse.redirect(
      new URL("/dashboard/subscription?payment=failed", req.url)
    );
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedData, "base64").toString("utf-8")
    );
    const { transaction_uuid, total_amount, product_code, transaction_code } =
      decoded;

    if (!transaction_uuid) {
      return NextResponse.redirect(
        new URL("/dashboard/subscription?payment=failed", req.url)
      );
    }

    await connectDB();
    const payment = await Payment.findOne({
      transactionUuid: transaction_uuid,
    });

    if (!payment) {
      return NextResponse.redirect(
        new URL("/dashboard/subscription?payment=not_found", req.url)
      );
    }

    // Prevent duplicate processing
    if (payment.status === "COMPLETED") {
      return NextResponse.redirect(
        new URL("/dashboard/subscription?payment=success", req.url)
      );
    }

    const config = getEsewaConfig();
    const statusResult = await verifyEsewaTransaction(
      product_code || config.merchantCode,
      payment.amount,
      transaction_uuid
    );

    if (
      statusResult?.status !== "COMPLETE" ||
      Number(total_amount) !== payment.amount
    ) {
      payment.status = "FAILED";
      payment.rawResponse = statusResult;
      await payment.save();
      await Subscription.findByIdAndUpdate(payment.subscriptionId, {
        status: "FAILED",
      });
      return NextResponse.redirect(
        new URL("/dashboard/subscription?payment=failed", req.url)
      );
    }

    payment.status = "COMPLETED";
    payment.esewaRefId = transaction_code || statusResult.ref_id || "";
    payment.rawResponse = statusResult;
    await payment.save();

    // Expire any previous active subscriptions for this business
    await Subscription.updateMany(
      {
        businessId: payment.businessId,
        status: "ACTIVE",
        _id: { $ne: payment.subscriptionId },
      },
      { status: "EXPIRED" }
    );

    const startDate = new Date();
    const endDate = new Date(startDate);
    if (payment.billingCycle === "YEARLY") {
      // 12 months + 2 months free = 14 months
      endDate.setMonth(endDate.getMonth() + 14);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    await Subscription.findByIdAndUpdate(payment.subscriptionId, {
      status: "ACTIVE",
      startDate,
      endDate,
    });

    const owner = await User.findOne({
      businessId: payment.businessId,
      role: { $in: ["Owner", "SHOP_OWNER"] },
    }).lean();
    if (owner?.email) {
      await sendPaymentConfirmationEmail(
        owner.email,
        owner.name,
        payment.planCode,
        payment.amount,
        payment.esewaRefId || payment.transactionUuid
      );
    }

    return NextResponse.redirect(
      new URL("/dashboard/subscription?payment=success", req.url)
    );
  } catch (error) {
    console.error("eSewa verify error:", error);
    return NextResponse.redirect(
      new URL("/dashboard/subscription?payment=failed", req.url)
    );
  }
}
