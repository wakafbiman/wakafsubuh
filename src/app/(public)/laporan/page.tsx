import type { Metadata } from "next";
import { getAnnualReports } from "@/lib/data";

export const metadata: Metadata = {
  title: "Laporan Transparansi",
  description:
    "Laporan tahunan dan akuntabilitas pengelolaan dana wakaf Nazhir Wakaf BIMAN Foundation.",
};

export default async function LaporanPage() {
  const reports = await getAnnualReports();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold">Laporan Transparansi Wakaf</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Unduh laporan penghimpunan, pengelolaan, dan penyaluran wakaf Nazhir Wakaf BIMAN Foundation.
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
          Laporan Akhir Tahun 2025 (PDF) dan laporan periode berikutnya akan dikelola melalui Admin Dashboard (`/admin/laporan`) dan Supabase Storage.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {reports.map((report) => (
            <article
              key={report.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6"
            >
              <p className="text-xs font-semibold text-[var(--brand-primary)]">
                Tahun {report.report_year}
              </p>
              <h2 className="mt-1 text-xl font-bold">{report.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                {report.description}
              </p>
              <a
                href={report.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                Unduh Laporan (PDF)
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
