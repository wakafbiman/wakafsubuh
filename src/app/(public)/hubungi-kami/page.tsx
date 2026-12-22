import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Alamat kantor Wakaf Tower Depok, WhatsApp layanan wakif, media sosial resmi, dan formulir kontak BIMAN Foundation.",
};

export default function HubungiKamiPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold">Hubungi Kami</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Tim Nazhir Wakaf BIMAN Foundation siap membantu konsultasi wakaf Anda.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-sm">
          <h2 className="text-lg font-bold">Kantor Layanan</h2>
          <p className="text-[var(--text-muted)]">
            {SITE_CONFIG.organization.address}
          </p>
          <ul className="space-y-2">
            <li>
              <strong>Email:</strong>{" "}
              <a
                href={`mailto:${SITE_CONFIG.organization.email}`}
                className="text-[var(--brand-primary)] hover:underline"
              >
                {SITE_CONFIG.organization.email}
              </a>
            </li>
            <li>
              <strong>WhatsApp:</strong>{" "}
              <a
                href={SITE_CONFIG.organization.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-primary)] hover:underline"
              >
                Chat Layanan Wakif
              </a>
            </li>
            <li>
              <strong>Instagram:</strong>{" "}
              <a
                href={SITE_CONFIG.organization.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-primary)] hover:underline"
              >
                @wakafsubuhcom
              </a>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Formulir Pesan
          </h2>
          <p className="mt-2">
            Endpoint <code>POST /api/contact</code> sudah siap; komponen formulir interaktif &amp; peta lokasi akan dibangun pada tahap UI/UX.
          </p>
        </div>
      </div>
    </div>
  );
}
