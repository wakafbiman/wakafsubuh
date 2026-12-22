import crypto from "node:crypto";
import type { DonationStatus } from "./types";

const IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === "true";

export const MIDTRANS_SNAP_JS_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

const MIDTRANS_SNAP_API_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

export interface CreateSnapParams {
  orderId: string;
  amount: number;
  programTitle: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  finishUrl: string;
}

export interface SnapTransactionResponse {
  token: string;
  redirect_url: string;
}

export async function createMidtransSnapTransaction(
  params: CreateSnapParams,
): Promise<SnapTransactionResponse> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY is not configured");
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");

  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: params.amount,
    },
    item_details: [
      {
        id: params.orderId,
        price: params.amount,
        quantity: 1,
        name: params.programTitle.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: params.donorName,
      email: params.donorEmail,
      phone: params.donorPhone,
    },
    callbacks: {
      finish: params.finishUrl,
    },
  };

  const response = await fetch(MIDTRANS_SNAP_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Midtrans Snap API error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as SnapTransactionResponse;
  return data;
}

export interface MidtransWebhookPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_id?: string;
  settlement_time?: string;
}

/**
 * Verifies Midtrans webhook authenticity using constant-time SHA-512 comparison:
 * SHA512(order_id + status_code + gross_amount + server_key)
 */
export function verifyMidtransSignature(payload: MidtransWebhookPayload): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey || !payload.signature_key) return false;

  const expected = crypto
    .createHash("sha512")
    .update(
      `${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`,
    )
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(payload.signature_key, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string,
): DonationStatus {
  if (transactionStatus === "capture") {
    return fraudStatus === "challenge" ? "pending" : "settlement";
  }
  if (transactionStatus === "settlement") return "settlement";
  if (transactionStatus === "pending") return "pending";
  if (transactionStatus === "expire") return "expire";
  if (transactionStatus === "cancel") return "cancel";
  if (transactionStatus === "deny") return "deny";
  if (transactionStatus === "refund" || transactionStatus === "partial_refund") {
    return "refund";
  }
  return "pending";
}

export function generateOrderId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `WS-${datePart}-${randPart}`;
}
