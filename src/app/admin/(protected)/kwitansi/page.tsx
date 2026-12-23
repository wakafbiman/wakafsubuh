import { ShieldAlert } from "lucide-react";
import { ReceiptDesigner } from "@/components/admin/ReceiptDesigner";
import { getAdminSession, isSupabaseConfigured } from "@/lib/admin-auth";
import { getReceiptSettings } from "@/lib/receipt-settings.server";

export const dynamic = "force-dynamic";

export default async function AdminReceiptSettingsPage() {
  const supabaseReady = isSupabaseConfigured();
  const session = supabaseReady ? await getAdminSession() : null;

  if (supabaseReady && session?.role !== "superadmin") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <h1 className="text-lg font-extrabold">Akses Khusus Superadmin</h1>
            <p className="mt-1 text-sm text-amber-900">
              Pengaturan desain kwitansi email dan template WhatsApp hanya dapat diubah oleh akun dengan peran{" "}
              <strong>superadmin</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const settings = await getReceiptSettings();
  const integrations = {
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Kwitansi Wakaf &amp; Notifikasi Otomatis
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Atur desain kwitansi Email dan template pesan WhatsApp yang dikirim otomatis setelah pembayaran terverifikasi Midtrans.
        </p>
      </div>

      <ReceiptDesigner
        initialSettings={settings}
        integrations={integrations}
        defaultTestEmail={session?.email ?? ""}
      />
    </div>
  );
}
