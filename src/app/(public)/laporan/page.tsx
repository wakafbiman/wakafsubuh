import { Download, FileText, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getAnnualReports } from "@/lib/data";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Laporan Transparansi",
  description:
    "Unduh laporan tahunan dan akuntabilitas pengelolaan dana wakaf Nazhir Wakaf BIMAN Foundation.",
};

export default async function LaporanPage() {
  const reports = await getAnnualReports();

  return (
    <div>
      <section className="dawn-hero text-white">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F9B715]">
            Akuntabilitas Nazhir
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Laporan Transparansi Wakaf
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
            Komitmen kami dalam menjaga amanah wakif melalui publikasi laporan penghimpunan, pengelolaan wakaf produktif, dan penyaluran manfaat secara berkala.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12">
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-bold text-[var(--brand-subuh)]">
              {SITE_CONFIG.organization.legalName} — {SITE_CONFIG.organization.bwiRegistrationNote}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {SITE_CONFIG.organization.bwiLicenseNumber} • Laporan dipublikasikan dalam format PDF ringan tanpa membebani kuota internet Anda.
            </p>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-10 text-center shadow-sm">
            <p className="text-base font-bold text-[var(--brand-subuh)]">
              Laporan tahunan sedang disiapkan.
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Laporan PDF akuntabilitas Nazhir akan tersedia untuk diunduh segera setelah dipublikasikan.
            </p>
          </div>
        ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {reports.map((report) => (
            <article
              key={report.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[var(--brand-primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-primary)]">
                    Tahun {report.report_year}
                  </span>
                  <FileText className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-xl font-extrabold text-[var(--brand-subuh)]">
                  {report.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {report.description}
                </p>
              </div>
              <div className="mt-6">
                <a
                  href={report.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--brand-primary-dark)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Unduh Laporan (PDF)
                </a>
              </div>
            </article>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
