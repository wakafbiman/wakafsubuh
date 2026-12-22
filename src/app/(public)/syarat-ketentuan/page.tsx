import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Ketentuan penunaian dan pengelolaan wakaf uang pada platform Wakaf Subuh BIMAN Foundation.",
};

export default function SyaratKetentuanPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-extrabold text-[var(--brand-subuh)]">
        Syarat &amp; Ketentuan Wakaf
      </h1>
      <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-sm leading-relaxed text-[var(--text-muted)] sm:p-8">
        <p>
          Seluruh dana wakaf uang yang ditunaikan melalui {SITE_CONFIG.name} dikelola oleh {SITE_CONFIG.organization.legalName} selaku Nazhir Wakaf resmi sesuai prinsip syariah dan peraturan Badan Wakaf Indonesia (BWI).
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          1. Akad &amp; Ikrar Wakaf Uang
        </h2>
        <p>
          Dengan menyelesaikan pembayaran wakaf melalui kanal pembayaran resmi di situs ini, wakif menyatakan ikrar wakaf uang secara sukarela untuk dikelola dan disalurkan manfaatnya sesuai program pilihan.
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          2. Verifikasi &amp; Bukti Transaksi
        </h2>
        <p>
          Transaksi dinyatakan sah setelah berstatus terverifikasi (settlement) oleh gateway pembayaran Midtrans. Bukti wakaf otomatis dikirim ke email dan WhatsApp yang didaftarkan.
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          3. Pelaporan Transparansi
        </h2>
        <p>
          Pengelolaan dan penyaluran dana wakaf dilaporkan secara terbuka melalui menu Kabar Wakaf Terkini serta Laporan Akhir Tahun di halaman Laporan.
        </p>
      </div>
    </div>
  );
}
