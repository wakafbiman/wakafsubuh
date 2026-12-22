#!/usr/bin/env node
/**
 * End-to-End Midtrans Webhook Test Script
 *
 * Generates a cryptographically valid SHA-512 Midtrans webhook signature and posts it
 * to your local or deployed /api/webhooks/midtrans endpoint.
 *
 * Usage:
 *   MIDTRANS_SERVER_KEY=SB-Mid-server-xxx node scripts/test-midtrans-webhook.mjs \
 *     --url http://localhost:3000/api/webhooks/midtrans \
 *     --order-id WS-20261222-ABCD1234 \
 *     --amount 50000 \
 *     --status settlement
 */

import crypto from "node:crypto";

function getArg(name, fallback) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const serverKey = process.env.MIDTRANS_SERVER_KEY;
if (!serverKey) {
  console.error("Error: Set MIDTRANS_SERVER_KEY environment variable first.");
  process.exit(1);
}

const targetUrl = getArg("url", "http://localhost:3000/api/webhooks/midtrans");
const orderId = getArg("order-id", "");
const amount = Number(getArg("amount", "50000"));
const transactionStatus = getArg("status", "settlement");

if (!orderId) {
  console.error("Error: --order-id is required (copy from POST /api/donations or Supabase donations table).");
  process.exit(1);
}

const statusCode = transactionStatus === "settlement" ? "200" : "201";
const grossAmount = amount.toFixed(2);
const signatureKey = crypto
  .createHash("sha512")
  .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
  .digest("hex");

const payload = {
  order_id: orderId,
  status_code: statusCode,
  gross_amount: grossAmount,
  signature_key: signatureKey,
  transaction_status: transactionStatus,
  fraud_status: "accept",
  payment_type: "qris",
  transaction_id: `sim-${crypto.randomBytes(6).toString("hex")}`,
  settlement_time: new Date().toISOString(),
};

console.log(`POST ${targetUrl}`);
console.log("Payload:", JSON.stringify(payload, null, 2));

const response = await fetch(targetUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

const text = await response.text();
console.log(`Response (${response.status}):`, text);
process.exit(response.ok ? 0 : 1);
