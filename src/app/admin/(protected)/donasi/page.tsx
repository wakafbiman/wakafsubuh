import {
  DonationsLedger,
  type AdminDonationRow,
} from "@/components/admin/DonationsLedger";
import { getAdminSession } from "@/lib/admin-auth";
import { getActivePrograms } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminDonasiPage() {
  const [session, programs] = await Promise.all([
    getAdminSession(),
    getActivePrograms(),
  ]);
  const supabase = createSupabaseAdminClient();

  let donations: AdminDonationRow[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("donations")
      .select(
        "id, order_id, donor_name, donor_email, donor_phone, is_anonymous, amount, status, payment_type, referral_code, paid_at, created_at, programs(slug, title)",
      )
      .order("created_at", { ascending: false })
      .limit(500);

    donations = (data ?? []).map((row) => {
      const prog = Array.isArray(row.programs) ? row.programs[0] : row.programs;
      const p = prog as { slug?: string; title?: string } | null;
      return {
        id: row.id,
        order_id: row.order_id,
        donor_name: row.donor_name,
        donor_email: row.donor_email,
        donor_phone: row.donor_phone,
        is_anonymous: Boolean(row.is_anonymous),
        amount: Number(row.amount),
        status: row.status,
        payment_type: row.payment_type,
        referral_code: row.referral_code ?? null,
        paid_at: row.paid_at,
        created_at: row.created_at,
        program_slug: p?.slug ?? "",
        program_title: p?.title ?? "Wakaf Subuh",
      };
    });
  }

  const canExportCsv =
    !session || session.role === "superadmin" || session.role === "finance";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Transaksi Wakaf &amp; Rekonsiliasi Midtrans
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Audit transaksi wakif dengan filter status, pencarian Order ID, kontrol privasi kontak (UU PDP), dan ekspor CSV untuk akuntansi BWI.
        </p>
      </div>

      <DonationsLedger
        donations={donations}
        programs={programs.map((p) => ({ slug: p.slug, title: p.title }))}
        canExportCsv={canExportCsv}
      />
    </div>
  );
}
