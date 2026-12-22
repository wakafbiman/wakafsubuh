import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Ketentuan penunaian dan pengelolaan wakaf uang di Wakaf Subuh.",
};

export default function SyaratKetentuanPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-extrabold">Syarat &amp; Ketentuan Wakaf</h1>
      <p className="text-sm leading-relaxed text-[var(--text-muted)]">
        Seluruh dana wakaf uang yang ditunaikan melalui {SITE_CONFIG.name} dikelola oleh {SITE_CONFIG.organization.legalName} sesuai prinsip syariah dan peraturan Badan Wakaf Indonesia (BWI). Dana wakaf yang telah terkonfirmasi berstatus sah sebagai ikrar wakaf uang.
      </p>
    </div>
  );
}
