import { ReportManager } from "@/components/admin/ReportManager";
import { getAnnualReports } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  const supabase = createSupabaseAdminClient();
  let reports: {
    id: string;
    report_year: number;
    title: string;
    description: string;
    pdf_url: string;
    cover_image_url: string | null;
    published_at: string;
    is_published: boolean;
  }[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("annual_reports")
      .select("*")
      .order("report_year", { ascending: false });
    reports = (data ?? []).map((r) => ({
      ...r,
      is_published: Boolean(r.is_published),
    }));
  }

  if (reports.length === 0) {
    const fallback = await getAnnualReports();
    reports = fallback.map((r) => ({ ...r, is_published: true }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Laporan Tahunan (PDF)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Unggah dan publikasikan PDF Laporan Transparansi Nazhir Wakaf BIMAN Foundation.
        </p>
      </div>

      <ReportManager initialReports={reports} />
    </div>
  );
}
