import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import {
  mapMidtransStatus,
  type MidtransWebhookPayload,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import { sendDonationReceipts } from "@/lib/notifications";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/webhooks/midtrans
 * Verified server-to-server Midtrans payment notification handler.
 * Updates donation status idempotently and dispatches Email & WhatsApp receipts on settlement.
 */
export async function POST(request: NextRequest) {
  let payload: MidtransWebhookPayload;
  try {
    payload = (await request.json()) as MidtransWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!verifyMidtransSignature(payload)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
  }

  // Acknowledge Midtrans dashboard "Test Notification URL" probes with 200 OK
  if (payload.order_id?.startsWith("payment_notif_test_")) {
    return NextResponse.json({
      ok: true,
      test: true,
      message: "Midtrans test notification received",
    });
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: donation, error: fetchError } = await supabaseAdmin
    .from("donations")
    .select(
      "id, order_id, donor_name, donor_email, donor_phone, donor_prayer, amount, status, receipt_sent_at, programs(title)",
    )
    .eq("order_id", payload.order_id)
    .single();

  if (fetchError || !donation) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const nextStatus = mapMidtransStatus(
    payload.transaction_status,
    payload.fraud_status,
  );
  const nowIso = new Date().toISOString();
  const isNewlySettled =
    nextStatus === "settlement" && donation.status !== "settlement";

  const { error: updateError } = await supabaseAdmin
    .from("donations")
    .update({
      status: nextStatus,
      payment_type: payload.payment_type ?? null,
      midtrans_transaction_id: payload.transaction_id ?? null,
      paid_at: isNewlySettled ? (payload.settlement_time ?? nowIso) : undefined,
      updated_at: nowIso,
    })
    .eq("id", donation.id);

  if (updateError) {
    console.error("[midtrans webhook] update failed:", updateError);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  // Send Email & WhatsApp receipts once upon settlement
  if (isNewlySettled && !donation.receipt_sent_at) {
    const programRecord = Array.isArray(donation.programs)
      ? donation.programs[0]
      : donation.programs;
    const programTitle =
      (programRecord as { title?: string } | null)?.title ?? "Wakaf Subuh";

    const dispatchResult = await sendDonationReceipts({
      orderId: donation.order_id,
      donorName: donation.donor_name,
      donorEmail: donation.donor_email,
      donorPhone: donation.donor_phone,
      donorPrayer: donation.donor_prayer,
      programTitle,
      amount: Number(donation.amount),
      paidAt: payload.settlement_time ?? nowIso,
      paymentType: payload.payment_type ?? null,
    });

    const sentAt = new Date().toISOString();
    const receiptUpdate: Record<string, string> = {};
    if (dispatchResult.emailSent || dispatchResult.waSent) {
      receiptUpdate.receipt_sent_at = sentAt;
    }
    if (dispatchResult.emailSent) {
      receiptUpdate.receipt_email_sent_at = sentAt;
    }
    if (dispatchResult.waSent) {
      receiptUpdate.receipt_wa_sent_at = sentAt;
    }

    if (Object.keys(receiptUpdate).length > 0) {
      await supabaseAdmin
        .from("donations")
        .update(receiptUpdate)
        .eq("id", donation.id);
    }
  }

  if (isNewlySettled) {
    revalidateTag("donations");
    revalidateTag("programs");
    revalidatePath("/");
    revalidatePath("/program");
  }

  return NextResponse.json({ ok: true, status: nextStatus });
}
