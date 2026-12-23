"use client";

import {
  CheckCircle2,
  Mail,
  MessageCircle,
  RotateCcw,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  DEFAULT_RECEIPT_SETTINGS,
  RECEIPT_PLACEHOLDERS,
  type ReceiptSettings,
  renderEmailReceiptHtml,
  renderEmailReceiptSubject,
  renderWhatsAppReceiptText,
  SAMPLE_RECEIPT_DATA,
  type WhatsAppProvider,
} from "@/lib/receipt-templates";

interface IntegrationStatus {
  hasResendKey: boolean;
  emailFrom: string;
  hasWhatsAppToken: boolean;
  whatsappApiUrl: string;
  hasQontakToken: boolean;
}

interface ReceiptDesignerProps {
  initialSettings: ReceiptSettings;
  integrations: IntegrationStatus;
  defaultTestEmail: string;
}

const COLOR_PRESETS = [
  { name: "Subuh Forest (Logo)", primary: "#1C371A", accent: "#D4920A" },
  { name: "Hijau Daun Logo", primary: "#30582B", accent: "#AFA93B" },
  { name: "Cahaya Fajar Klasik", primary: "#0B2E33", accent: "#D9822B" },
  { name: "Biru Amanah", primary: "#0F2942", accent: "#0D9488" },
];

export function ReceiptDesigner({
  initialSettings,
  integrations,
  defaultTestEmail,
}: ReceiptDesignerProps) {
  const [tab, setTab] = useState<"email" | "whatsapp">("email");
  const [form, setForm] = useState<ReceiptSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [testEmail, setTestEmail] = useState(defaultTestEmail);
  const [testPhone, setTestPhone] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  const previewHtml = useMemo(
    () => renderEmailReceiptHtml(form, SAMPLE_RECEIPT_DATA),
    [form],
  );

  const previewSubject = useMemo(
    () => renderEmailReceiptSubject(form, SAMPLE_RECEIPT_DATA),
    [form],
  );

  const previewWaText = useMemo(
    () => renderWhatsAppReceiptText(form, SAMPLE_RECEIPT_DATA),
    [form],
  );

  function updateField<K extends keyof ReceiptSettings>(
    key: K,
    value: ReceiptSettings[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function appendPlaceholderToWa(token: string) {
    setForm((prev) => ({
      ...prev,
      wa_message_template: `${prev.wa_message_template}${prev.wa_message_template.endsWith(" ") || prev.wa_message_template.endsWith("\n") ? "" : " "}${token}`,
    }));
  }

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/receipt-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email_enabled: form.email_enabled,
          email_subject: form.email_subject,
          email_header_title: form.email_header_title,
          email_header_subtitle: form.email_header_subtitle,
          email_logo_url: form.email_logo_url ?? "",
          email_primary_color: form.email_primary_color,
          email_accent_color: form.email_accent_color,
          email_greeting: form.email_greeting,
          email_body_intro: form.email_body_intro,
          email_closing_doa: form.email_closing_doa,
          email_footer_note: form.email_footer_note,
          email_cta_label: form.email_cta_label,
          email_show_prayer: form.email_show_prayer,
          wa_enabled: form.wa_enabled,
          wa_provider: form.wa_provider,
          wa_message_template: form.wa_message_template,
          wa_qontak_template_id: form.wa_qontak_template_id ?? "",
          wa_qontak_channel_id: form.wa_qontak_channel_id ?? "",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        settings?: ReceiptSettings;
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal menyimpan pengaturan kwitansi.",
        });
        return;
      }
      if (data.settings) {
        setForm({ ...DEFAULT_RECEIPT_SETTINGS, ...data.settings, id: "default" });
      }
      setFeedback({
        type: "success",
        text: "Desain kwitansi & template notifikasi berhasil disimpan. Transaksi sukses berikutnya akan memakai template terbaru ini.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest(channel: "email" | "whatsapp") {
    const target = channel === "email" ? testEmail.trim() : testPhone.trim();
    if (!target) {
      setFeedback({
        type: "error",
        text:
          channel === "email"
            ? "Masukkan alamat email tujuan uji coba terlebih dahulu."
            : "Masukkan nomor WhatsApp tujuan uji coba terlebih dahulu (contoh: 081234567890).",
      });
      return;
    }

    setSendingTest(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/receipt-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          target,
          settings: {
            email_enabled: form.email_enabled,
            email_subject: form.email_subject,
            email_header_title: form.email_header_title,
            email_header_subtitle: form.email_header_subtitle,
            email_logo_url: form.email_logo_url ?? "",
            email_primary_color: form.email_primary_color,
            email_accent_color: form.email_accent_color,
            email_greeting: form.email_greeting,
            email_body_intro: form.email_body_intro,
            email_closing_doa: form.email_closing_doa,
            email_footer_note: form.email_footer_note,
            email_cta_label: form.email_cta_label,
            email_show_prayer: form.email_show_prayer,
            wa_enabled: form.wa_enabled,
            wa_provider: form.wa_provider,
            wa_message_template: form.wa_message_template,
            wa_qontak_template_id: form.wa_qontak_template_id ?? "",
            wa_qontak_channel_id: form.wa_qontak_channel_id ?? "",
          },
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Pengiriman uji coba gagal.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: data.message || "Uji coba berhasil dikirim.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Gagal terhubung ke server untuk mengirim uji coba.",
      });
    } finally {
      setSendingTest(false);
    }
  }

  function handleResetDefault() {
    setForm(DEFAULT_RECEIPT_SETTINGS);
    setFeedback({
      type: "success",
      text: "Form dikembalikan ke template default. Klik 'Simpan Perubahan' untuk menerapkan.",
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar & Integration Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold ${
              integrations.hasResendKey
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Resend Email: {integrations.hasResendKey ? "Terhubung" : "Belum disetel"}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold ${
              integrations.hasQontakToken || integrations.hasWhatsAppToken
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp:{" "}
            {integrations.hasQontakToken
              ? "Qontak Siap"
              : integrations.hasWhatsAppToken
                ? "Gateway Aktif"
                : "Belum Terhubung (Siap dikonfigurasi nanti)"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--text-muted)] transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--brand-primary-dark)] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-2">
        <button
          type="button"
          onClick={() => setTab("email")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            tab === "email"
              ? "bg-[var(--brand-subuh)] text-white shadow-sm"
              : "bg-white text-[var(--text-muted)] hover:bg-slate-100"
          }`}
        >
          <Mail className="h-4 w-4" />
          Kwitansi Email (Resend)
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
              form.email_enabled
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {form.email_enabled ? "Aktif" : "Nonaktif"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab("whatsapp")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            tab === "whatsapp"
              ? "bg-[var(--brand-subuh)] text-white shadow-sm"
              : "bg-white text-[var(--text-muted)] hover:bg-slate-100"
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          Kwitansi WhatsApp (Fonnte / Qontak)
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
              form.wa_enabled
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {form.wa_enabled ? "Aktif" : "Siap Nanti"}
          </span>
        </button>
      </div>

      {/* EMAIL TAB */}
      {tab === "email" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Editor */}
          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--brand-subuh)]">
                  Pengaturan Desain Email
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Dikirim otomatis saat Midtrans mengirim status <code>settlement</code>.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.email_enabled}
                  onChange={(e) => updateField("email_enabled", e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Aktifkan Email Otomatis
              </label>
            </div>

            {/* Color Presets */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[var(--brand-subuh)]">
                Palet Warna Kwitansi
              </p>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      updateField("email_primary_color", preset.primary);
                      updateField("email_accent_color", preset.accent);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-50"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: preset.accent }}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    Warna Header (Utama)
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.email_primary_color}
                      onChange={(e) =>
                        updateField("email_primary_color", e.target.value)
                      }
                      className="h-9 w-10 cursor-pointer rounded border border-[var(--border-subtle)]"
                    />
                    <input
                      type="text"
                      value={form.email_primary_color}
                      onChange={(e) =>
                        updateField("email_primary_color", e.target.value)
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    Warna Tombol &amp; Aksen
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.email_accent_color}
                      onChange={(e) =>
                        updateField("email_accent_color", e.target.value)
                      }
                      className="h-9 w-10 cursor-pointer rounded border border-[var(--border-subtle)]"
                    />
                    <input
                      type="text"
                      value={form.email_accent_color}
                      onChange={(e) =>
                        updateField("email_accent_color", e.target.value)
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Text fields */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold">Subjek Email</label>
                <input
                  type="text"
                  value={form.email_subject}
                  onChange={(e) => updateField("email_subject", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold">Judul Header</label>
                  <input
                    type="text"
                    value={form.email_header_title}
                    onChange={(e) =>
                      updateField("email_header_title", e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold">Subjudul Header</label>
                  <input
                    type="text"
                    value={form.email_header_subtitle}
                    onChange={(e) =>
                      updateField("email_header_subtitle", e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold">
                  URL Logo Lembaga <span className="font-normal text-[var(--text-muted)]">(opsional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://wakafsubuh.com/logo.png"
                  value={form.email_logo_url ?? ""}
                  onChange={(e) =>
                    updateField("email_logo_url", e.target.value || null)
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold">Sapaan Pembuka</label>
                <input
                  type="text"
                  value={form.email_greeting}
                  onChange={(e) => updateField("email_greeting", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold">Paragraf Pembuka</label>
                <textarea
                  rows={2}
                  value={form.email_body_intro}
                  onChange={(e) => updateField("email_body_intro", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold">Teks Tombol CTA</label>
                <input
                  type="text"
                  value={form.email_cta_label}
                  onChange={(e) => updateField("email_cta_label", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold">Doa Penutup</label>
                <textarea
                  rows={2}
                  value={form.email_closing_doa}
                  onChange={(e) => updateField("email_closing_doa", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold">Catatan Footer</label>
                <input
                  type="text"
                  value={form.email_footer_note}
                  onChange={(e) => updateField("email_footer_note", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={form.email_show_prayer}
                  onChange={(e) =>
                    updateField("email_show_prayer", e.target.checked)
                  }
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Tampilkan kotak Ikrar / Doa Wakif di kwitansi (jika diisi wakif)
              </label>
            </div>

            {/* Placeholder legend */}
            <div className="rounded-xl bg-[var(--surface-bg)] p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--brand-subuh)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--brand-dawn)]" />
                Variabel Dinamis (bisa dipakai di teks di atas):
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RECEIPT_PLACEHOLDERS.map((p) => (
                  <span
                    key={p.token}
                    title={p.label}
                    className="rounded-md border border-[var(--border-subtle)] bg-white px-2 py-0.5 font-mono text-[10px] text-[var(--brand-primary)]"
                  >
                    {p.token}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Preview + Test Send */}
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
              <div className="border-b border-[var(--border-subtle)] bg-slate-50 px-4 py-3 text-xs">
                <p className="font-bold text-[var(--brand-subuh)]">
                  Pratinjau Langsung Email
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                  <strong>Dari:</strong> {integrations.emailFrom}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  <strong>Subjek:</strong> {previewSubject}
                </p>
              </div>
              <iframe
                title="Pratinjau Kwitansi Email"
                srcDoc={previewHtml}
                className="h-[640px] w-full border-0 bg-[#FAF9F6]"
              />
            </div>

            {/* Test Email Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
              <p className="text-xs font-extrabold text-[var(--brand-subuh)]">
                Kirim Email Uji Coba (menggunakan draf saat ini)
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={() => handleSendTest("email")}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-dawn)] px-4 py-2 text-xs font-bold text-white transition hover:bg-[var(--brand-dawn-hover)] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingTest ? "Mengirim..." : "Kirim Tes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* WHATSAPP TAB */
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Editor */}
          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--brand-subuh)]">
                  Template Kwitansi WhatsApp
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Dikirim otomatis ke nomor WhatsApp wakif saat transaksi lunas.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.wa_enabled}
                  onChange={(e) => updateField("wa_enabled", e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Aktifkan WA Otomatis
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold">
                Penyedia WhatsApp Business / Gateway
              </label>
              <select
                value={form.wa_provider}
                onChange={(e) =>
                  updateField("wa_provider", e.target.value as WhatsAppProvider)
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2.5 text-xs font-semibold"
              >
                <option value="fonnte">Fonnte / Gateway HTTP Umum</option>
                <option value="qontak">
                  Mekari Qontak (WhatsApp Business API — Resmi)
                </option>
                <option value="custom">Custom Webhook Gateway</option>
              </select>
            </div>

            {form.wa_provider === "qontak" ? (
              <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                <p className="text-xs font-extrabold text-[var(--brand-subuh)]">
                  Konfigurasi Mekari Qontak (WhatsApp Business API)
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                  Setelah akun WhatsApp Business Qontak Anda aktif, tambahkan{" "}
                  <code>QONTAK_API_TOKEN</code> di Vercel Environment Variables, lalu isi ID di bawah ini. Urutan parameter template HSM Qontak:{" "}
                  <code>{"{{1}}"}</code>=Nama Wakif, <code>{"{{2}}"}</code>=Program,{" "}
                  <code>{"{{3}}"}</code>=Nominal, <code>{"{{4}}"}</code>=ID Transaksi,{" "}
                  <code>{"{{5}}"}</code>=Link Bukti.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold">
                      Channel Integration ID
                    </label>
                    <input
                      type="text"
                      placeholder="contoh: 3f7e8a90-..."
                      value={form.wa_qontak_channel_id ?? ""}
                      onChange={(e) =>
                        updateField(
                          "wa_qontak_channel_id",
                          e.target.value || null,
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold">
                      Message Template ID
                    </label>
                    <input
                      type="text"
                      placeholder="contoh: a1b2c3d4-..."
                      value={form.wa_qontak_template_id ?? ""}
                      onChange={(e) =>
                        updateField(
                          "wa_qontak_template_id",
                          e.target.value || null,
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-bold">
                Isi Pesan WhatsApp
              </label>
              <textarea
                rows={11}
                value={form.wa_message_template}
                onChange={(e) =>
                  updateField("wa_message_template", e.target.value)
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 font-mono text-xs leading-relaxed"
              />
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                Klik variabel di bawah untuk menyisipkan ke akhir pesan:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {RECEIPT_PLACEHOLDERS.map((p) => (
                  <button
                    key={p.token}
                    type="button"
                    onClick={() => appendPlaceholderToWa(p.token)}
                    title={`Sisipkan ${p.label}`}
                    className="cursor-pointer rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)]"
                  >
                    + {p.token}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live WhatsApp Preview + Test Send */}
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#E5DDD5] shadow-sm">
              <div className="flex items-center gap-2.5 bg-[#075E54] px-4 py-3 text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-extrabold">
                  WS
                </div>
                <div>
                  <p className="text-xs font-bold">Wakaf Subuh BIMAN</p>
                  <p className="text-[10px] text-emerald-200">
                    Pratinjau Pesan WhatsApp ({form.wa_provider.toUpperCase()})
                  </p>
                </div>
              </div>
              <div className="p-5">
                <div className="ml-auto max-w-md rounded-2xl rounded-tr-none bg-[#DCF8C6] p-3.5 text-xs leading-relaxed text-[#111B21] shadow-sm">
                  <pre className="whitespace-pre-wrap font-sans">
                    {previewWaText}
                  </pre>
                  <p className="mt-1.5 text-right text-[10px] text-[#667781]">
                    04:45 WIB ✓✓
                  </p>
                </div>
              </div>
            </div>

            {/* Test WhatsApp Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
              <p className="text-xs font-extrabold text-[var(--brand-subuh)]">
                Kirim WhatsApp Uji Coba
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Membutuhkan <code>WHATSAPP_API_TOKEN</code> (Fonnte) atau{" "}
                <code>QONTAK_API_TOKEN</code> (Qontak) di environment server.
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={() => handleSendTest("whatsapp")}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingTest ? "Mengirim..." : "Kirim Tes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
