import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  adminReceiptSettingsSchema,
  adminTestReceiptSchema,
} from "@/lib/admin-validations";
import { sendEmailReceipt, sendWhatsAppReceipt } from "@/lib/notifications";
import { getReceiptSettings } from "@/lib/receipt-settings.server";
import {
  DEFAULT_RECEIPT_SETTINGS,
  type ReceiptSettings,
  SAMPLE_RECEIPT_DATA,
} from "@/lib/receipt-templates";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function getIntegrationStatus() {
  return {
    hasResendKey: Boolean(process.env.RESEND_API_KEY),
    emailFrom:
      process.env.EMAIL_FROM || "Wakaf Subuh BIMAN <salam@wakafsubuh.com>",
    hasWhatsAppToken: Boolean(
      process.env.WHATSAPP_API_TOKEN &&
        process.env.WHATSAPP_API_TOKEN !== "your-whatsapp-token",
    ),
    whatsappApiUrl: process.env.WHATSAPP_API_URL || "",
    hasQontakToken: Boolean(process.env.QONTAK_API_TOKEN),
  };
}

/**
 * GET /api/admin/receipt-settings
 * Superadmin-only: returns saved receipt design & WhatsApp template settings.
 */
export async function GET() {
  const { errorResponse } = await requireAdminApi(["superadmin"]);
  if (errorResponse) return errorResponse;

  const settings = await getReceiptSettings();
  return NextResponse.json({
    settings,
    integrations: getIntegrationStatus(),
  });
}

/**
 * PATCH /api/admin/receipt-settings
 * Superadmin-only: saves updated email receipt design and WhatsApp template.
 */
export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(["superadmin"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  const parsed = adminReceiptSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validasi pengaturan kwitansi gagal.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("receipt_settings")
    .upsert(
      {
        id: "default",
        ...parsed.data,
        updated_at: nowIso,
        updated_by: session.userId,
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      {
        error:
          error.message ||
          "Gagal menyimpan pengaturan kwitansi. Pastikan migrasi 0004_receipt_settings.sql sudah dijalankan.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    settings: data as ReceiptSettings,
    integrations: getIntegrationStatus(),
  });
}

/**
 * POST /api/admin/receipt-settings
 * Superadmin-only: sends a live test Email or WhatsApp receipt using current draft settings.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin"]);
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  const parsed = adminTestReceiptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data uji coba tidak valid." },
      { status: 422 },
    );
  }

  const saved = await getReceiptSettings();
  const effectiveSettings: ReceiptSettings = parsed.data.settings
    ? {
        ...DEFAULT_RECEIPT_SETTINGS,
        ...parsed.data.settings,
        id: "default",
      }
    : saved;

  const samplePayload = {
    ...SAMPLE_RECEIPT_DATA,
    paidAt: new Date().toISOString(),
    donorEmail:
      parsed.data.channel === "email"
        ? parsed.data.target
        : SAMPLE_RECEIPT_DATA.donorEmail,
    donorPhone:
      parsed.data.channel === "whatsapp"
        ? parsed.data.target
        : SAMPLE_RECEIPT_DATA.donorPhone,
  };

  if (parsed.data.channel === "email") {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "RESEND_API_KEY belum dikonfigurasi di environment server." },
        { status: 503 },
      );
    }
    const ok = await sendEmailReceipt(samplePayload, effectiveSettings);
    if (!ok) {
      return NextResponse.json(
        {
          error:
            "Gagal mengirim email uji coba melalui Resend. Periksa EMAIL_FROM (domain terverifikasi) dan RESEND_API_KEY.",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({
      ok: true,
      message: `Email kwitansi uji coba berhasil dikirim ke ${parsed.data.target}.`,
    });
  }

  // WhatsApp test send
  if (effectiveSettings.wa_provider === "qontak") {
    if (!process.env.QONTAK_API_TOKEN && !process.env.WHATSAPP_API_TOKEN) {
      return NextResponse.json(
        {
          error:
            "QONTAK_API_TOKEN belum dikonfigurasi di environment server. Tambahkan token Qontak terlebih dahulu.",
        },
        { status: 503 },
      );
    }
    if (
      !effectiveSettings.wa_qontak_channel_id ||
      !effectiveSettings.wa_qontak_template_id
    ) {
      return NextResponse.json(
        {
          error:
            "Isi Qontak Channel Integration ID dan Message Template ID terlebih dahulu.",
        },
        { status: 422 },
      );
    }
  } else if (
    !process.env.WHATSAPP_API_TOKEN ||
    process.env.WHATSAPP_API_TOKEN === "your-whatsapp-token"
  ) {
    return NextResponse.json(
      {
        error:
          "WHATSAPP_API_TOKEN belum dikonfigurasi di environment server. Anda tetap bisa menyimpan template untuk digunakan nanti.",
      },
      { status: 503 },
    );
  }

  const ok = await sendWhatsAppReceipt(samplePayload, effectiveSettings);
  if (!ok) {
    return NextResponse.json(
      {
        error:
          "Gagal mengirim pesan WhatsApp uji coba. Periksa kredensial gateway WhatsApp di environment server.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: `Pesan WhatsApp uji coba berhasil dikirim ke ${parsed.data.target}.`,
  });
}
