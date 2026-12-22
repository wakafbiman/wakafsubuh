import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan perlindungan data pribadi wakif sesuai Undang-Undang Pelindungan Data Pribadi (UU PDP).",
};

export default function KebijakanPrivasiPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-extrabold text-[var(--brand-subuh)]">
        Kebijakan Privasi
      </h1>
      <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-sm leading-relaxed text-[var(--text-muted)] sm:p-8">
        <p>
          {SITE_CONFIG.organization.legalName} berkomitmen melindungi data pribadi seluruh wakif sesuai ketentuan Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022).
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          1. Data yang Kami Kumpulkan
        </h2>
        <p>
          Kami mengumpulkan nama lengkap, alamat email, nomor WhatsApp/telepon, pilihan program wakaf, serta nominal transaksi guna menerbitkan bukti wakaf uang, memproses pembayaran melalui Midtrans, dan mengirimkan laporan penyaluran.
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          2. Perlindungan Data Publik
        </h2>
        <p>
          Alamat email, nomor telepon, dan rincian pembayaran tidak pernah ditampilkan pada halaman publik maupun API publik. Wakif juga dapat memilih opsi anonim (&ldquo;Hamba Allah&rdquo;) saat berwakaf.
        </p>
        <h2 className="pt-2 text-base font-bold text-[var(--brand-subuh)]">
          3. Hak Wakif atas Pengingat &amp; Data
        </h2>
        <p>
          Layanan Pengingat Wakaf Subuh bersifat opsional (opt-in) dan dapat dihentikan kapan saja melalui tautan berhenti berlangganan 1-klik atau dengan menghubungi {SITE_CONFIG.organization.email}.
        </p>
      </div>
    </div>
  );
}
