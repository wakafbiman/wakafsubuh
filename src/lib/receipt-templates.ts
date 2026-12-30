import { formatDateTimeWib, formatRupiah } from "./format";
import { SITE_CONFIG } from "./site-config";

export type WhatsAppProvider = "fonnte" | "qontak" | "custom";

export interface ReceiptSettings {
  id: "default";
  email_enabled: boolean;
  email_subject: string;
  email_header_title: string;
  email_header_subtitle: string;
  email_logo_url: string | null;
  email_primary_color: string;
  email_accent_color: string;
  email_greeting: string;
  email_body_intro: string;
  email_closing_doa: string;
  email_footer_note: string;
  email_cta_label: string;
  email_show_prayer: boolean;
  wa_enabled: boolean;
  wa_provider: WhatsAppProvider;
  wa_message_template: string;
  wa_qontak_template_id: string | null;
  wa_qontak_channel_id: string | null;
  updated_at?: string;
}

export interface ReceiptRenderData {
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

export const RECEIPT_PLACEHOLDERS = [
  { token: "{{donor_name}}", label: "Nama Wakif" },
  { token: "{{program_title}}", label: "Nama Program" },
  { token: "{{amount}}", label: "Nominal (Rp)" },
  { token: "{{order_id}}", label: "ID Transaksi" },
  { token: "{{paid_at}}", label: "Waktu Bayar (WIB)" },
  { token: "{{payment_type}}", label: "Metode Bayar" },
  { token: "{{receipt_url}}", label: "Link Bukti Wakaf" },
  { token: "{{donor_prayer}}", label: "Ikrar / Doa Wakif" },
  { token: "{{org_name}}", label: "Nama Lembaga" },
] as const;

export const DEFAULT_RECEIPT_SETTINGS: ReceiptSettings = {
  id: "default",
  email_enabled: true,
  email_subject: "Bukti Wakaf {{amount}} — {{program_title}} ({{order_id}})",
  email_header_title: "Bukti Penerimaan Wakaf",
  email_header_subtitle: "Nazhir Wakaf Yayasan BIMAN",
  email_logo_url: `${SITE_CONFIG.url}/logo.png`,
  email_primary_color: "#1C371A",
  email_accent_color: "#D4920A",
  email_greeting: "Jazakallahu Khairan, {{donor_name}}",
  email_body_intro:
    "Alhamdulillah, wakaf Anda telah kami terima dengan amanah melalui {{org_name}}. Berikut adalah ringkasan bukti transaksi wakaf Anda:",
  email_closing_doa:
    "Semoga Allah SWT membalas kebaikan Anda, melapangkan rezeki, dan menjadikan wakaf ini sebagai pahala jariyah yang terus mengalir.",
  email_footer_note:
    "Yayasan BIMAN (Nazhir Wakaf Terdaftar BWI No. 3.3.00223) • Jl. Margonda Raya, Depok, Jawa Barat",
  email_cta_label: "Lihat Bukti Wakaf & Aktifkan Pengingat Subuh",
  email_show_prayer: true,
  wa_enabled: false,
  wa_provider: "fonnte",
  wa_message_template: [
    "Assalamu'alaikum {{donor_name}},",
    "",
    "Jazakallahu khairan. Wakaf Anda telah kami terima dengan amanah:",
    "• Program: {{program_title}}",
    "• Nominal: {{amount}}",
    "• ID Transaksi: {{order_id}}",
    "• Waktu: {{paid_at}}",
    "",
    "Bukti transaksi digital:",
    "{{receipt_url}}",
    "",
    "Semoga menjadi pahala jariyah yang terus mengalir.",
    "— Nazhir Wakaf BIMAN Foundation",
  ].join("\n"),
  wa_qontak_template_id: null,
  wa_qontak_channel_id: null,
};

export const SAMPLE_RECEIPT_DATA: ReceiptRenderData = {
  orderId: "WS-20261223-SAMPLE01",
  donorName: "Ahmad Fauzi",
  donorEmail: "wakif@contoh.com",
  donorPhone: "081234567890",
  donorPrayer: "Semoga menjadi amal jariyah untuk kedua orang tua kami.",
  programTitle: "Wakaf Air",
  amount: 100000,
  paidAt: "2026-12-23T04:45:00+07:00",
  paymentType: "qris",
};

function sanitizeHexColor(hex: string, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : fallback;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPaymentMethod(paymentType?: string | null): string {
  if (!paymentType) return "Midtrans";
  return paymentType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildVariables(data: ReceiptRenderData): Record<string, string> {
  const receiptUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(data.orderId)}`;
  return {
    "{{donor_name}}": data.donorName,
    "{{program_title}}": data.programTitle,
    "{{amount}}": formatRupiah(data.amount),
    "{{order_id}}": data.orderId,
    "{{paid_at}}": formatDateTimeWib(data.paidAt),
    "{{payment_type}}": formatPaymentMethod(data.paymentType),
    "{{receipt_url}}": receiptUrl,
    "{{donor_prayer}}": data.donorPrayer?.trim() || "-",
    "{{org_name}}": SITE_CONFIG.organization.legalName,
  };
}

export function interpolateTemplate(
  template: string,
  data: ReceiptRenderData,
): string {
  const vars = buildVariables(data);
  let output = template;
  for (const [token, value] of Object.entries(vars)) {
    output = output.split(token).join(value);
  }
  return output;
}

export function renderEmailReceiptSubject(
  settings: ReceiptSettings,
  data: ReceiptRenderData,
): string {
  return interpolateTemplate(settings.email_subject, data);
}

export function renderWhatsAppReceiptText(
  settings: ReceiptSettings,
  data: ReceiptRenderData,
): string {
  return interpolateTemplate(settings.wa_message_template, data);
}

export function renderEmailReceiptHtml(
  settings: ReceiptSettings,
  data: ReceiptRenderData,
): string {
  const primary = sanitizeHexColor(settings.email_primary_color, "#1C371A");
  const accent = sanitizeHexColor(settings.email_accent_color, "#D4920A");
  const receiptUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(data.orderId)}`;
  const formattedAmount = formatRupiah(data.amount);
  const paidAtWib = formatDateTimeWib(data.paidAt);
  const paymentMethod = formatPaymentMethod(data.paymentType);

  const headerTitle = escapeHtml(
    interpolateTemplate(settings.email_header_title, data),
  );
  const headerSubtitle = escapeHtml(
    interpolateTemplate(settings.email_header_subtitle, data),
  );
  const greeting = escapeHtml(
    interpolateTemplate(settings.email_greeting, data),
  );
  const intro = escapeHtml(
    interpolateTemplate(settings.email_body_intro, data),
  ).replace(/\n/g, "<br/>");
  const closingDoa = escapeHtml(
    interpolateTemplate(settings.email_closing_doa, data),
  ).replace(/\n/g, "<br/>");
  const footerNote = escapeHtml(
    interpolateTemplate(settings.email_footer_note, data),
  ).replace(/\n/g, "<br/>");
  const ctaLabel = escapeHtml(
    interpolateTemplate(settings.email_cta_label, data),
  );

  const logoBlock =
    settings.email_logo_url && /^https?:\/\//i.test(settings.email_logo_url)
      ? `<img src="${escapeHtml(settings.email_logo_url)}" alt="Logo" style="max-height:44px;max-width:180px;margin:0 auto 12px;display:block;object-fit:contain;" />`
      : "";

  const prayerBlock =
    settings.email_show_prayer && data.donorPrayer?.trim()
      ? `
        <div style="margin:20px 0;padding:14px 16px;background-color:#FDF3E7;border-left:4px solid ${accent};border-radius:8px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#9A5B13;">Ikrar / Doa Wakif</p>
          <p style="margin:0;font-size:13px;line-height:1.5;color:#3F2E18;font-style:italic;">"${escapeHtml(data.donorPrayer.trim())}"</p>
        </div>
      `
      : "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${headerTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#102327;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF9F6;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8E8;box-shadow:0 4px 16px rgba(11,46,51,0.06);">
          <!-- Header -->
          <tr>
            <td style="background-color:${primary};padding:28px 28px 24px;text-align:center;">
              ${logoBlock}
              <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F9B715;">${headerSubtitle}</p>
              <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#FFFFFF;line-height:1.3;">${headerTitle}</h1>
              <div style="margin:14px auto 0;display:inline-block;background-color:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);border-radius:999px;padding:4px 14px;font-size:11px;font-weight:700;color:#A7F3D0;">
                ✓ PEMBAYARAN TERVERIFIKASI
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 10px;font-size:18px;font-weight:800;color:${primary};">${greeting}</h2>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#52656A;">${intro}</p>

              <!-- Amount Highlight -->
              <div style="background-color:#EAF6F5;border:1px solid #CBE7E5;border-radius:12px;padding:18px 20px;text-align:center;margin-bottom:20px;">
                <p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#30582B;">Nominal Wakaf Diterima</p>
                <p style="margin:6px 0 0;font-size:28px;font-weight:800;color:${primary};">${escapeHtml(formattedAmount)}</p>
              </div>

              <!-- Transaction Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:13px;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;color:#52656A;">Nomor Transaksi</td>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;text-align:right;font-weight:700;color:#102327;">${escapeHtml(data.orderId)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;color:#52656A;">Nama Wakif</td>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;text-align:right;font-weight:700;color:#102327;">${escapeHtml(data.donorName)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;color:#52656A;">Program Wakaf</td>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;text-align:right;font-weight:700;color:#30582B;">${escapeHtml(data.programTitle)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;color:#52656A;">Metode Pembayaran</td>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;text-align:right;font-weight:600;color:#102327;">${escapeHtml(paymentMethod)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;color:#52656A;">Waktu Verifikasi</td>
                  <td style="padding:10px 0;border-bottom:1px solid #E2E8E8;text-align:right;font-weight:600;color:#102327;">${escapeHtml(paidAtWib)}</td>
                </tr>
              </table>

              ${prayerBlock}

              <!-- CTA Button -->
              <div style="text-align:center;margin:26px 0 22px;">
                <a href="${receiptUrl}" style="display:inline-block;background-color:${accent};color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:700;padding:13px 24px;border-radius:10px;">
                  ${ctaLabel}
                </a>
              </div>

              <!-- Closing Doa -->
              <p style="margin:0;font-size:13px;line-height:1.65;color:#52656A;text-align:center;">
                ${closingDoa}
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF9F6;border-top:1px solid #E2E8E8;padding:16px 28px;text-align:center;">
              <p style="margin:0;font-size:11px;line-height:1.5;color:#6B7280;">
                ${footerNote}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
