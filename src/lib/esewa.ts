import crypto from "crypto";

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

  const res = await fetch(url, { method: "GET", cache: "no-store" });
  if (!res.ok) {
    throw new Error(`eSewa status check failed with ${res.status}`);
  }
  return res.json();
}
