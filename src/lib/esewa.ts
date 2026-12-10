import crypto from "crypto";
import type { NextRequest } from "next/server";

function isLocalOrPrivateHost(host: string): boolean {
  const hostname = host.split(":")[0].toLowerCase();
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname.endsWith(".local")
  ) {
    return true;
  }
  if (/^10\./.test(hostname) || /^192\.168\./.test(hostname)) {
    return true;
  }
  const match172 = hostname.match(/^172\.(\d+)\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

/**
 * Resolves the live request origin dynamically across localhost, LAN/hotspot IPs,
 * tunnels (ngrok/Cloudflare), and Vercel deployments without hardcoded env URLs.
 */
export function getAppBaseUrl(req: NextRequest): string {
  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host =
    forwardedHost || req.headers.get("host")?.split(",")[0]?.trim();

  if (host && !host.startsWith("0.0.0.0")) {
    const forwardedProto = req.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const proto =
      forwardedProto || (isLocalOrPrivateHost(host) ? "http" : "https");
    return `${proto}://${host}`;
  }

  return req.nextUrl.origin;
}

export function getEsewaConfig() {
  return {
    paymentUrl:
      process.env.ESEWA_PAYMENT_URL ||
      "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
    statusUrl:
      process.env.ESEWA_STATUS_URL ||
      "https://rc.esewa.com.np/api/epay/transaction/status/",
    merchantCode: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST",
    secretKey: process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q",
  };
}

export function generateEsewaSignature(
  totalAmount: string,
  transactionUuid: string,
  productCode: string
): string {
  const { secretKey } = getEsewaConfig();
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");
}

/**
 * Verifies the HMAC-SHA256 signature inside eSewa v2's callback `data` payload.
 * Used alongside the status API so payments still succeed if a local/mobile
 * network cannot reach eSewa's secondary status endpoint.
 */
export function verifyEsewaCallbackSignature(
  payload: Record<string, unknown>
): boolean {
  const signature =
    typeof payload.signature === "string" ? payload.signature.trim() : "";
  const signedFieldNames =
    typeof payload.signed_field_names === "string"
      ? payload.signed_field_names.trim()
      : "";

  if (!signature || !signedFieldNames) {
    return false;
  }

  const fields = signedFieldNames
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

  if (fields.length === 0) {
    return false;
  }

  const message = fields
    .map((field) => `${field}=${payload[field] ?? ""}`)
    .join(",");

  const { secretKey } = getEsewaConfig();
  const expected = crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function verifyEsewaTransaction(
  productCode: string,
  totalAmount: number,
  transactionUuid: string
) {
  const { statusUrl } = getEsewaConfig();
  const url = `${statusUrl}?product_code=${encodeURIComponent(
    productCode
  )}&total_amount=${encodeURIComponent(
    totalAmount.toString()
  )}&transaction_uuid=${encodeURIComponent(transactionUuid)}`;

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`eSewa status check failed with ${res.status}`);
  }
  return res.json();
}
