import { ExternalLink, Mail, MapPin, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Alamat kantor Wakaf Tower Depok, layanan WhatsApp wakif, email, media sosial resmi, dan formulir kontak Nazhir Wakaf BIMAN Foundation.",
};

export default function HubungiKamiPage() {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Wakaf Tower Ruko Graha Depok Mas Jl. Arif Rahman Hakim No. 3 Depok",
  )}`;

  return (
    <div>
      <section className="dawn-hero text-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F6C27F]">
            Layanan Wakif
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Hubungi Kami
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
            Tim Nazhir Wakaf BIMAN Foundation siap membantu konsultasi wakaf uang, wakaf perusahaan/korporasi, maupun konfirmasi transaksi.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[var(--brand-subuh)]">
              Kantor Layanan Wakaf Tower
            </h2>

            <div className="flex items-start gap-3 text-sm text-[var(--text-muted)]">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <div>
                <p>{SITE_CONFIG.organization.address}</p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-primary)] hover:underline"
                >
                  Buka di Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4 text-sm">
              <a
                href={`mailto:${SITE_CONFIG.organization.email}`}
                className="flex items-center gap-3 font-medium text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
              >
                <Mail className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                {SITE_CONFIG.organization.email}
              </a>

              <a
                href={SITE_CONFIG.organization.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat Layanan Wakif via WhatsApp
              </a>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                Media Sosial Resmi
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                <a
                  href={SITE_CONFIG.organization.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-subuh)] hover:border-[var(--brand-primary)]"
                >
                  Instagram @wakafsubuhcom
                </a>
                <a
                  href={SITE_CONFIG.organization.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-subuh)] hover:border-[var(--brand-primary)]"
                >
                  YouTube BIMAN Foundation
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
