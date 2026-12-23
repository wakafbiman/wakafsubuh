import { Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="bg-[var(--brand-subuh)] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-12">
        {/* Brand & BWI Proof */}
        <div className="space-y-4 md:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-bg)] p-1.5 shadow-sm">
              <Image
                src="/logo.png"
                alt="Logo Wakaf Subuh"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </span>
            <div>
              <p className="text-base font-extrabold leading-tight">
                {SITE_CONFIG.name}
              </p>
              <p className="text-xs text-white/70">
                {SITE_CONFIG.organization.legalName}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-white/75">
            {SITE_CONFIG.description}
          </p>

          <div className="inline-flex items-start gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-[#FEF3C7]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F9B715]" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {SITE_CONFIG.organization.bwiRegistrationNote}
              </p>
              <p className="text-white/70">
                {SITE_CONFIG.organization.bwiLicenseNumber}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation & Legal */}
        <div className="space-y-3 md:col-span-3">
          <p className="text-sm font-bold text-[#F9B715]">Navigasi &amp; Transparansi</p>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link href="/program" className="transition hover:text-white">
                Program Wakaf
              </Link>
            </li>
            <li>
              <Link href="/pengingat-subuh" className="transition hover:text-white">
                Pengingat Wakaf Subuh
              </Link>
            </li>
            <li>
              <Link href="/kabar" className="transition hover:text-white">
                Kabar Wakaf Terkini
              </Link>
            </li>
            <li>
              <Link href="/laporan" className="transition hover:text-white">
                Laporan Tahunan (PDF)
              </Link>
            </li>
            <li>
              <Link href="/kebijakan-privasi" className="transition hover:text-white">
                Kebijakan Privasi (UU PDP)
              </Link>
            </li>
            <li>
              <Link href="/syarat-ketentuan" className="transition hover:text-white">
                Syarat &amp; Ketentuan Wakaf
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Address */}
        <div className="space-y-3 md:col-span-4">
          <p className="text-sm font-bold text-[#F9B715]">Kantor &amp; Layanan Wakif</p>
          <div className="flex items-start gap-2.5 text-sm text-white/80">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F9B715]" aria-hidden="true" />
            <p>{SITE_CONFIG.organization.address}</p>
          </div>
          <div className="space-y-2 pt-1 text-sm">
            <a
              href={`mailto:${SITE_CONFIG.organization.email}`}
              className="flex items-center gap-2 text-white/80 transition hover:text-white"
            >
              <Mail className="h-4 w-4 text-[#F9B715]" aria-hidden="true" />
              {SITE_CONFIG.organization.email}
            </a>
            <a
              href={SITE_CONFIG.organization.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4 text-[#F9B715]" aria-hidden="true" />
              Konsultasi Wakaf via WhatsApp
            </a>
          </div>
          <div className="flex gap-4 pt-1 text-xs text-white/75">
            <a
              href={SITE_CONFIG.organization.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Instagram (@wakafsubuhcom)
            </a>
            <a
              href={SITE_CONFIG.organization.socials.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline-offset-4 hover:underline"
            >
              YouTube (BIMAN)
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/65">
        © {new Date().getFullYear()} {SITE_CONFIG.organization.legalName}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
