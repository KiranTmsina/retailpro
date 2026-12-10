import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAppBaseUrl } from "@/lib/esewa";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";

export const dynamic = "force-dynamic";

async function extractFailureUuid(req: NextRequest): Promise<string | null> {
  const queryUuid =
    req.nextUrl.searchParams.get("uuid") ||
    req.nextUrl.searchParams.get("transaction_uuid");
  if (queryUuid) return queryUuid;

  if (req.method === "POST") {
    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => null);
      if (body?.transaction_uuid || body?.uuid) {
        return String(body.transaction_uuid || body.uuid);
      }
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const form = await req.formData().catch(() => null);
      const val = form?.get("transaction_uuid") || form?.get("uuid");
      if (val) return val.toString();
    }
  }

  return null;
}

async function handleFailure(req: NextRequest) {
  const origin = getAppBaseUrl(req);
  const uuid = await extractFailureUuid(req);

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
    new URL("/dashboard/subscription?payment=failed", origin),
    { status: 303 }
  );
}

export async function GET(req: NextRequest) {
  return handleFailure(req);
}

export async function POST(req: NextRequest) {
  return handleFailure(req);
}
