import {
  VolunteerManager,
  type AdminVolunteerRow,
} from "@/components/admin/VolunteerManager";
import { getAdminSession } from "@/lib/admin-auth";
import { SITE_CONFIG } from "@/lib/site-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

interface AdminRelawanPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function AdminRelawanPage({
  searchParams,
}: AdminRelawanPageProps) {
  const [{ from, to }, session] = await Promise.all([
    searchParams,
    getAdminSession(),
  ]);
  const supabase = createSupabaseAdminClient();

  let volunteers: AdminVolunteerRow[] = [];

  if (supabase) {
    let donQuery = supabase
      .from("donations")
      .select("referral_code, amount, status, created_at")
      .not("referral_code", "is", null)
      .limit(10000);

    if (from) donQuery = donQuery.gte("created_at", `${from}T00:00:00+07:00`);
    if (to) donQuery = donQuery.lte("created_at", `${to}T23:59:59+07:00`);

    const [{ data: volRows }, { data: donRows }] = await Promise.all([
      supabase
        .from("volunteers")
        .select("*")
        .order("team_name", { ascending: true })
        .order("code", { ascending: true })
        .limit(2000),
      donQuery,
    ]);

    const statsMap = new Map<
      string,
      { settledCount: number; settledAmount: number; pendingCount: number }
    >();

    for (const d of donRows ?? []) {
      const code = String(d.referral_code || "").toUpperCase();
      if (!code) continue;
      const cur = statsMap.get(code) ?? {
        settledCount: 0,
        settledAmount: 0,
        pendingCount: 0,
      };
      if (d.status === "settlement") {
        cur.settledCount += 1;
        cur.settledAmount += Number(d.amount);
      } else if (d.status === "pending") {
        cur.pendingCount += 1;
      }
      statsMap.set(code, cur);
    }

    volunteers = (volRows ?? []).map((v) => {
      const s = statsMap.get(v.code) ?? {
        settledCount: 0,
        settledAmount: 0,
        pendingCount: 0,
      };
      return {
        id: v.id,
        code: v.code,
        full_name: v.full_name,
        team_name: v.team_name,
        phone: v.phone,
        email: v.email,
        target_amount: Number(v.target_amount ?? 0),
        is_active: Boolean(v.is_active),
        notes: v.notes,
        settled_count: s.settledCount,
        settled_amount: s.settledAmount,
        pending_count: s.pendingCount,
      };
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Relawan &amp; Referral Wakaf (Duta Wakaf)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kelola 200+ relawan per tim (format otomatis{" "}
          <code>WSC001-101</code>), impor CSV massal, bagikan link referral{" "}
          <code>/r/KODE</code> (cookie 7 hari), dan pantau capaian penghimpunan terverifikasi Midtrans.
        </p>
      </div>

      <VolunteerManager
        initialVolunteers={volunteers}
        siteUrl={SITE_CONFIG.url.replace(/\/$/, "")}
        canDelete={!session || session.role === "superadmin"}
        initialFrom={from ?? ""}
        initialTo={to ?? ""}
      />
    </div>
  );
}
