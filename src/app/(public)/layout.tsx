import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-white"
      >
        Langsung ke konten utama
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-bold text-[var(--brand-primary)]">
            {SITE_CONFIG.name}
          </Link>
          <nav aria-label="Navigasi utama" className="hidden gap-6 md:flex">
            {SITE_CONFIG.navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[var(--text-muted)] transition hover:text-[var(--brand-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/#form-wakaf"
            className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
          >
            Wakaf Sekarang
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="text-base font-bold text-[var(--brand-primary)]">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              {SITE_CONFIG.organization.legalName}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {SITE_CONFIG.organization.bwiRegistrationNote} •{" "}
              {SITE_CONFIG.organization.bwiLicenseNumber}
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold">Alamat Kantor</p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              {SITE_CONFIG.organization.address}
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold">Tautan &amp; Kebijakan</p>
            <ul className="mt-2 space-y-1 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/laporan" className="hover:text-[var(--brand-primary)]">
                  Laporan Transparansi
                </Link>
              </li>
              <li>
                <Link href="/kebijakan-privasi" className="hover:text-[var(--brand-primary)]">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-[var(--brand-primary)]">
                  Syarat &amp; Ketentuan
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.organization.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--brand-primary)]"
                >
                  Konsultasi Wakaf via WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--border-subtle)] py-4 text-center text-xs text-[var(--text-muted)]">
          © {new Date().getFullYear()} {SITE_CONFIG.organization.legalName}. Seluruh hak cipta dilindungi.
        </div>
      </footer>
    </div>
  );
}
