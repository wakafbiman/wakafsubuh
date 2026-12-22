import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan perlindungan data pribadi wakif sesuai UU PDP.",
};

export default function KebijakanPrivasiPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-extrabold">Kebijakan Privasi</h1>
      <p className="text-sm leading-relaxed text-[var(--text-muted)]">
        {SITE_CONFIG.organization.legalName} berkomitmen melindungi data pribadi wakif sesuai Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022). Informasi kontak (email dan nomor telepon) hanya digunakan untuk verifikasi pembayaran, pengiriman bukti wakaf, dan layanan pengingat yang Anda pilih secara eksplisit—dan tidak pernah ditampilkan secara publik.
      </p>
    </div>
  );
}
