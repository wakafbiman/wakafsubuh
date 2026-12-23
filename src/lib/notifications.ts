import { formatRupiah, normalizeIndonesianPhone } from "./format";
import { getReceiptSettings } from "./receipt-settings.server";
import {
  escapeHtml,
  type ReceiptRenderData,
  type ReceiptSettings,
  renderEmailReceiptHtml,
  renderEmailReceiptSubject,
  renderWhatsAppReceiptText,
} from "./receipt-templates";
import { SITE_CONFIG } from "./site-config";

export interface ReceiptPayload {
  orderId: string;
  donorName: string;
  donorEmail?: string | null;
  donorPhone?: string | null;
  donorPrayer?: string | null;
  programTitle: string;
  amount: number;
  paidAt: string;
  paymentType?: string | null;
}

export interface ReceiptDispatchResult {
  emailSent: boolean;
  waSent: boolean;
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
 * Sends a branded donation receipt email via Resend using editable receipt_settings.
 */
export async function sendEmailReceipt(
  payload: ReceiptPayload,
  settingsOverride?: ReceiptSettings,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const recipient = payload.donorEmail?.trim();
  if (!apiKey || !recipient) return false;

  const settings = settingsOverride ?? (await getReceiptSettings());
  if (!settings.email_enabled && !settingsOverride) return false;

  const from =
    process.env.EMAIL_FROM || "Wakaf Subuh BIMAN <salam@wakafsubuh.com>";
  const renderData: ReceiptRenderData = {
    orderId: payload.orderId,
    donorName: payload.donorName,
    donorEmail: recipient,
    donorPhone: payload.donorPhone,
    donorPrayer: payload.donorPrayer,
    programTitle: payload.programTitle,
    amount: payload.amount,
    paidAt: payload.paidAt,
    paymentType: payload.paymentType,
  };

  const subject = renderEmailReceiptSubject(settings, renderData);
  const html = renderEmailReceiptHtml(settings, renderData);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[notifications] Resend email receipt failed:", res.status, errText);
    return false;
  }

  return true;
}

/**
 * Sends a WhatsApp message via Fonnte / Custom HTTP gateway.
 */
export async function sendWhatsAppMessage(
  phone: string,
  message: string,
): Promise<boolean> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const token = process.env.WHATSAPP_API_TOKEN;
  if (!apiUrl || !token || !phone.trim()) return false;

  const target = normalizeIndonesianPhone(phone);
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ target, message }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[notifications] WhatsApp gateway failed:", res.status, errText);
    return false;
  }

  return true;
}

/**
 * Sends a WhatsApp Business HSM receipt via Mekari Qontak Chat API.
 * Uses QONTAK_API_TOKEN (or falls back to WHATSAPP_API_TOKEN) plus
 * wa_qontak_channel_id & wa_qontak_template_id configured in Superadmin dashboard.
 */
async function sendQontakReceipt(
  payload: ReceiptPayload,
  settings: ReceiptSettings,
): Promise<boolean> {
  const token = process.env.QONTAK_API_TOKEN || process.env.WHATSAPP_API_TOKEN;
  const channelId = settings.wa_qontak_channel_id?.trim();
  const templateId = settings.wa_qontak_template_id?.trim();
  const phone = payload.donorPhone?.trim();

  if (!token || !channelId || !templateId || !phone) {
    return false;
  }

  const target = normalizeIndonesianPhone(phone);
  const receiptUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(payload.orderId)}`;
  const endpoint =
    process.env.QONTAK_API_URL ||
    "https://service-chat.qontak.com/api/open/v1/broadcasts/whatsapp/direct";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to_number: target,
      to_name: payload.donorName,
      message_template_id: templateId,
      channel_integration_id: channelId,
      language: { code: "id" },
      parameters: {
        body: [
          { key: "1", value: "donor_name", value_text: payload.donorName },
          { key: "2", value: "program_title", value_text: payload.programTitle },
          { key: "3", value: "amount", value_text: formatRupiah(payload.amount) },
          { key: "4", value: "order_id", value_text: payload.orderId },
          { key: "5", value: "receipt_url", value_text: receiptUrl },
        ],
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[notifications] Qontak WhatsApp receipt failed:", res.status, errText);
    return false;
  }

  return true;
}

/**
 * Sends a WhatsApp donation receipt using the active provider in receipt_settings.
 */
export async function sendWhatsAppReceipt(
  payload: ReceiptPayload,
  settingsOverride?: ReceiptSettings,
): Promise<boolean> {
  const phone = payload.donorPhone?.trim();
  if (!phone) return false;

  const settings = settingsOverride ?? (await getReceiptSettings());
  if (!settings.wa_enabled && !settingsOverride) return false;

  if (settings.wa_provider === "qontak") {
    return sendQontakReceipt(payload, settings);
  }

  const message = renderWhatsAppReceiptText(settings, {
    orderId: payload.orderId,
    donorName: payload.donorName,
    donorEmail: payload.donorEmail,
    donorPhone: phone,
    donorPrayer: payload.donorPrayer,
    programTitle: payload.programTitle,
    amount: payload.amount,
    paidAt: payload.paidAt,
    paymentType: payload.paymentType,
  });

  return sendWhatsAppMessage(phone, message);
}

/**
 * Dispatches Email & WhatsApp receipts upon successful Midtrans settlement.
 * Respects superadmin toggles and skips channels without donor contact info.
 */
export async function sendDonationReceipts(
  payload: ReceiptPayload,
): Promise<ReceiptDispatchResult> {
  const settings = await getReceiptSettings();

  const [emailResult, waResult] = await Promise.allSettled([
    settings.email_enabled && payload.donorEmail?.trim()
      ? sendEmailReceipt(payload, settings)
      : Promise.resolve(false),
    settings.wa_enabled && payload.donorPhone?.trim()
      ? sendWhatsAppReceipt(payload, settings)
      : Promise.resolve(false),
  ]);

  return {
    emailSent: emailResult.status === "fulfilled" && emailResult.value,
    waSent: waResult.status === "fulfilled" && waResult.value,
  };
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
    const from = process.env.EMAIL_FROM || "Wakaf Subuh BIMAN <salam@wakafsubuh.com>";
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
