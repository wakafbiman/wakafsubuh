import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getActivePrograms, getWakafStats } from "@/lib/data";
import { calculateProgressPercent, formatDateTimeWib, formatRupiah } from "@/lib/format";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = createSupabaseAdminClient();
  const [stats, programs] = await Promise.all([
    getWakafStats(),
    getActivePrograms(),
  ]);

  let pendingCount = 0;
  let activeReminderCount = 0;
  let recentTx: {
    id: string;
    order_id: string;
    donor_name: string;
    amount: number;
    status: string;
    created_at: string;
  }[] = [];

  if (supabase) {
    const [pendingRes, remRes, txRes] = await Promise.all([
      supabase
        .from("donations")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("wakaf_reminders")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("donations")
        .select("id, order_id, donor_name, amount, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    pendingCount = pendingRes.count ?? 0;
    activeReminderCount = remRes.count ?? 0;
    recentTx = (txRes.data ?? []).map((r) => ({
      ...r,
      amount: Number(r.amount),
    }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Ringkasan Nazhir Wakaf
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Pantau penghimpunan wakaf, status transaksi Midtrans, progres program, dan subscriber Pengingat Subuh.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Total Wakaf Terverifikasi
          </p>
          <p className="tabular-nums mt-2 text-2xl font-extrabold text-[var(--brand-primary)]">
            {formatRupiah(stats.total_collected)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {stats.total_donations.toLocaleString("id-ID")} transaksi lunas
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Transaksi Pending
          </p>
          <p className="tabular-nums mt-2 text-2xl font-extrabold text-[var(--brand-dawn)]">
            {pendingCount}
          </p>
          <Link
            href="/admin/donasi"
            className="mt-1 inline-block text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Cek ledger donasi →
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Program Wakaf Aktif
          </p>
          <p className="tabular-nums mt-2 text-2xl font-extrabold text-[var(--brand-subuh)]">
            {programs.length}
          </p>
          <Link
            href="/admin/program"
            className="mt-1 inline-block text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Kelola program →
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Subscriber Pengingat Subuh
          </p>
          <p className="tabular-nums mt-2 text-2xl font-extrabold text-[var(--brand-subuh)]">
            {activeReminderCount}
          </p>
          <Link
            href="/admin/pengingat"
            className="mt-1 inline-block text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Monitor pengingat →
          </Link>
        </div>
      </div>

      {/* Program Progress + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--brand-subuh)]">
              Progres Penghimpunan Program
            </h2>
            <Link
              href="/admin/program"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-primary)] hover:underline"
            >
              Kelola <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {programs.map((p) => {
              const pct = calculateProgressPercent(
                p.collected_amount,
                p.target_amount,
              );
              return (
                <div key={p.id} className="space-y-1">
                  <div className="tabular-nums flex justify-between text-xs">
                    <span className="font-bold text-[var(--brand-subuh)]">
                      {p.title}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {formatRupiah(p.collected_amount)} / {formatRupiah(p.target_amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--brand-subuh)]">
              Transaksi Terbaru
            </h2>
            <Link
              href="/admin/donasi"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-primary)] hover:underline"
            >
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentTx.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Belum ada transaksi di database Supabase. Transaksi Midtrans baru akan muncul otomatis di sini.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)] text-xs">
              {recentTx.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-bold text-[var(--brand-subuh)]">
                      {tx.donor_name}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      {tx.order_id} • {formatDateTimeWib(tx.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums font-bold text-[var(--brand-primary)]">
                      {formatRupiah(tx.amount)}
                    </p>
                    <span className="uppercase text-[var(--text-muted)]">
                      {tx.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
