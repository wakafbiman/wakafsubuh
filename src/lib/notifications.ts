import { formatRupiah, normalizeIndonesianPhone } from "./format";
import { SITE_CONFIG } from "./site-config";

export interface ReceiptPayload {
  orderId: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  programTitle: string;
  amount: number;
  paidAt: string;
}

export interface ReminderDispatchPayload {
  donorName: string;
  email?: string | null;
  phone?: string | null;
  channel: "whatsapp" | "email" | "both";
  programSlug?: string;
  programTitle: string;
  suggestedAmount: number;
  unsubscribeToken: string;
}

/**
 * Sends a donation receipt email via Resend (gracefully no-ops if RESEND_API_KEY is unset).
 */
export async function sendEmailReceipt(payload: ReceiptPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.EMAIL_FROM || "Wakaf Subuh <no-reply@wakafsubuh.com>";
  const receiptUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(payload.orderId)}`;
  const formattedAmount = formatRupiah(payload.amount);

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
      <h2>Jazakallahu Khairan, ${escapeHtml(payload.donorName)}</h2>
      <p>Wakaf Anda telah kami terima dengan amanah melalui <strong>${SITE_CONFIG.organization.legalName}</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Nomor Transaksi</td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;"><strong>${escapeHtml(payload.orderId)}</strong></td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Program</td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">${escapeHtml(payload.programTitle)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Nominal Wakaf</td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;"><strong>${formattedAmount}</strong></td></tr>
      </table>
      <p><a href="${receiptUrl}">Lihat Bukti Wakaf &amp; Aktifkan Pengingat Subuh</a></p>
      <p style="font-size: 12px; color: #6b7280;">Semoga Allah SWT mengganti harta yang diwakafkan dengan keberkahan dan pahala jariyah yang terus mengalir.</p>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [payload.donorEmail],
      subject: `Bukti Wakaf ${formattedAmount} — ${payload.programTitle} (${payload.orderId})`,
      html,
    }),
  });

  return res.ok;
}

/**
 * Sends a WhatsApp message via a configurable provider adapter (e.g., Fonnte / Wablas).
 */
export async function sendWhatsAppMessage(phone: string, message: string): Promise<boolean> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const token = process.env.WHATSAPP_API_TOKEN;
  if (!apiUrl || !token) return false;

  const target = normalizeIndonesianPhone(phone);
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ target, message }),
  });

  return res.ok;
}

export async function sendDonationReceipts(payload: ReceiptPayload): Promise<void> {
  const receiptUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(payload.orderId)}`;
  const waMessage = [
    `Assalamu'alaikum ${payload.donorName},`,
    ``,
    `Jazakallahu khairan. Wakaf Anda telah kami terima:`,
    `• Program: ${payload.programTitle}`,
    `• Nominal: ${formatRupiah(payload.amount)}`,
    `• ID Transaksi: ${payload.orderId}`,
    ``,
    `Bukti transaksi: ${receiptUrl}`,
    `— Nazhir Wakaf BIMAN Foundation`,
  ].join("\n");

  await Promise.allSettled([
    sendEmailReceipt(payload),
    sendWhatsAppMessage(payload.donorPhone, waMessage),
  ]);
}

export async function sendWakafSubuhReminder(
  payload: ReminderDispatchPayload,
): Promise<boolean> {
  const donateUrl = new URL(SITE_CONFIG.url);
  if (payload.programSlug) donateUrl.searchParams.set("program", payload.programSlug);
  donateUrl.searchParams.set("amount", String(payload.suggestedAmount));

  const unsubUrl = `${SITE_CONFIG.url}/api/reminders?unsubscribe=${encodeURIComponent(payload.unsubscribeToken)}`;
  const amountText = formatRupiah(payload.suggestedAmount);

  const tasks: Promise<boolean>[] = [];

  if ((payload.channel === "whatsapp" || payload.channel === "both") && payload.phone) {
    const waText = [
      `Assalamu'alaikum ${payload.donorName}, selamat menunaikan ibadah Subuh 🌅`,
      ``,
      `Mari awali pagi ini dengan keberkahan *Wakaf Subuh* untuk *${payload.programTitle}* (${amountText}):`,
      donateUrl.toString(),
      ``,
      `Berhenti berlangganan pengingat: ${unsubUrl}`,
    ].join("\n");
    tasks.push(sendWhatsAppMessage(payload.phone, waText));
  }

  if (
    (payload.channel === "email" || payload.channel === "both") &&
    payload.email &&
    process.env.RESEND_API_KEY
  ) {
    const from = process.env.EMAIL_FROM || "Wakaf Subuh <no-reply@wakafsubuh.com>";
    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from,
          to: [payload.email],
          subject: `Pengingat Wakaf Subuh — ${payload.programTitle}`,
          html: `<p>Assalamu'alaikum ${escapeHtml(payload.donorName)},</p>
            <p>Awali pagi ini dengan keberkahan Wakaf Subuh untuk <strong>${escapeHtml(payload.programTitle)}</strong> (${amountText}).</p>
            <p><a href="${donateUrl.toString()}">Tunaikan Wakaf Subuh Sekarang</a></p>
            <p style="font-size:12px;color:#6b7280;"><a href="${unsubUrl}">Berhenti menerima pengingat ini</a></p>`,
        }),
      }).then((r) => r.ok),
    );
  }

  const results = await Promise.allSettled(tasks);
  return results.some((r) => r.status === "fulfilled" && r.value);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
