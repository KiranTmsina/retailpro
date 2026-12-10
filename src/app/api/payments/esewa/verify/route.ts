import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";
import { User } from "@/models/User";
import {
  getAppBaseUrl,
  getEsewaConfig,
  verifyEsewaCallbackSignature,
  verifyEsewaTransaction,
} from "@/lib/esewa";
import { sendPaymentConfirmationEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

interface EsewaCallbackPayload {
  transaction_uuid?: string;
  total_amount?: string | number;
  product_code?: string;
  transaction_code?: string;
  status?: string;
}

function decodeBase64Payload(encoded: string): EsewaCallbackPayload | null {
  try {
    const normalized = encoded.trim();
    if (!normalized) return null;
    const json = Buffer.from(normalized, "base64").toString("utf-8");
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object"
      ? (parsed as EsewaCallbackPayload)
      : null;
  } catch {
    return null;
  }
}

async function extractCallbackPayload(
  req: NextRequest
): Promise<EsewaCallbackPayload> {
  const queryData = req.nextUrl.searchParams.get("data");
  if (queryData) {
    const decoded = decodeBase64Payload(queryData);
    if (decoded) return decoded;
  }

  const queryUuid = req.nextUrl.searchParams.get("transaction_uuid");
  if (queryUuid) {
    return {
      transaction_uuid: queryUuid,
      total_amount: req.nextUrl.searchParams.get("total_amount") ?? undefined,
      product_code: req.nextUrl.searchParams.get("product_code") ?? undefined,
      transaction_code:
        req.nextUrl.searchParams.get("transaction_code") ?? undefined,
      status: req.nextUrl.searchParams.get("status") ?? undefined,
    };
  }

  if (req.method === "POST") {
    const contentType = (req.headers.get("content-type") || "").toLowerCase();

    if (contentType.includes("application/json")) {
      const body = (await req.json().catch(() => null)) as
        | (EsewaCallbackPayload & { data?: string })
        | null;
      if (body?.data && typeof body.data === "string") {
        const decoded = decodeBase64Payload(body.data);
        if (decoded) return decoded;
      }
      if (body) return body;
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const form = await req.formData().catch(() => null);
      if (form) {
        const formData = form.get("data");
        if (typeof formData === "string") {
          const decoded = decodeBase64Payload(formData);
          if (decoded) return decoded;
        }
        return {
          transaction_uuid: form.get("transaction_uuid")?.toString(),
          total_amount: form.get("total_amount")?.toString(),
          product_code: form.get("product_code")?.toString(),
          transaction_code: form.get("transaction_code")?.toString(),
          status: form.get("status")?.toString(),
        };
      }
    } else {
      const rawText = await req.text().catch(() => "");
      if (rawText) {
        try {
          const parsed = JSON.parse(rawText) as EsewaCallbackPayload & {
            data?: string;
          };
          if (parsed?.data && typeof parsed.data === "string") {
            const decoded = decodeBase64Payload(parsed.data);
            if (decoded) return decoded;
          }
          return parsed;
        } catch {
          const params = new URLSearchParams(rawText);
          const dataParam = params.get("data");
          if (dataParam) {
            const decoded = decodeBase64Payload(dataParam);
            if (decoded) return decoded;
          }
          return {
            transaction_uuid: params.get("transaction_uuid") ?? undefined,
            total_amount: params.get("total_amount") ?? undefined,
            product_code: params.get("product_code") ?? undefined,
            transaction_code: params.get("transaction_code") ?? undefined,
            status: params.get("status") ?? undefined,
          };
        }
      }
    }
  }

  return {};
}

function redirectToSubscription(
  baseUrl: string,
  statusQuery: "success" | "failed" | "not_found"
) {
  return NextResponse.redirect(
    new URL(`/dashboard/subscription?payment=${statusQuery}`, baseUrl),
    { status: 303 }
  );
}

async function handleVerify(req: NextRequest) {
  const origin = getAppBaseUrl(req);

  try {
    const decoded = await extractCallbackPayload(req);
    const {
      transaction_uuid,
      total_amount,
      product_code,
      transaction_code,
      status: callbackStatus,
    } = decoded;

    if (!transaction_uuid) {
      return redirectToSubscription(origin, "failed");
    }

    await connectDB();
    const payment = await Payment.findOne({
      transactionUuid: transaction_uuid,
    });

    if (!payment) {
      return redirectToSubscription(origin, "not_found");
    }

    // Prevent duplicate processing
    if (payment.status === "COMPLETED") {
      return redirectToSubscription(origin, "success");
    }

    const config = getEsewaConfig();
    const hasValidSignature = verifyEsewaCallbackSignature(
      decoded as Record<string, unknown>
    );

    let statusResult: Record<string, unknown> | null = null;
    let statusCheckError: string | null = null;
    try {
      statusResult = await verifyEsewaTransaction(
        product_code || config.merchantCode,
        payment.amount,
        transaction_uuid
      );
    } catch (statusErr) {
      statusCheckError =
        statusErr instanceof Error ? statusErr.message : "Status check failed";
      console.warn(
        `[eSewa Verify] Status API unavailable (${statusCheckError}); checking callback signature.`
      );
    }

    const parsedTotalAmount = Number(
      String(
        total_amount ?? statusResult?.total_amount ?? payment.amount
      ).replace(/,/g, "")
    );

    const verifiedByStatusApi = statusResult?.status === "COMPLETE";
    const verifiedBySignedCallback =
      hasValidSignature && callbackStatus === "COMPLETE";

    if (
      (!verifiedByStatusApi && !(statusCheckError && verifiedBySignedCallback)) ||
      (callbackStatus && callbackStatus !== "COMPLETE") ||
      Number.isNaN(parsedTotalAmount) ||
      parsedTotalAmount !== payment.amount
    ) {
      payment.status = "FAILED";
      payment.rawResponse = statusResult || {
        callbackStatus,
        hasValidSignature,
        statusCheckError,
      };
      await payment.save();
      await Subscription.findByIdAndUpdate(payment.subscriptionId, {
        status: "FAILED",
      });
      return redirectToSubscription(origin, "failed");
    }

    payment.status = "COMPLETED";
    payment.esewaRefId =
      transaction_code ||
      (typeof statusResult?.ref_id === "string" ? statusResult.ref_id : "") ||
      "";
    payment.rawResponse = statusResult || {
      ...decoded,
      verifiedVia: "HMAC_SIGNATURE_FALLBACK",
    };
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

    try {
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
    } catch (mailErr) {
      console.error("eSewa confirmation email error:", mailErr);
    }

    return redirectToSubscription(origin, "success");
  } catch (error) {
    console.error("eSewa verify error:", error);
    return redirectToSubscription(origin, "failed");
  }
}

export async function GET(req: NextRequest) {
  return handleVerify(req);
}

export async function POST(req: NextRequest) {
  return handleVerify(req);
}
