"use client";

import { Download, Eye, EyeOff, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDateTimeWib, formatRupiah } from "@/lib/format";

export interface AdminDonationRow {
  id: string;
  order_id: string;
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  is_anonymous: boolean;
  amount: number;
  status: string;
  payment_type: string | null;
  referral_code?: string | null;
  paid_at: string | null;
  created_at: string;
  program_slug: string;
  program_title: string;
}

interface DonationsLedgerProps {
  donations: AdminDonationRow[];
  programs: { slug: string; title: string }[];
  canExportCsv: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  settlement: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  expire: "bg-slate-100 text-slate-600 border-slate-200",
  cancel: "bg-rose-50 text-rose-700 border-rose-200",
  deny: "bg-rose-50 text-rose-700 border-rose-200",
  refund: "bg-purple-50 text-purple-700 border-purple-200",
};

export function DonationsLedger({
  donations,
  programs,
  canExportCsv,
}: DonationsLedgerProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showPii, setShowPii] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donations.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (programFilter !== "all" && row.program_slug !== programFilter) return false;
      if (!q) return true;
      return (
        row.order_id.toLowerCase().includes(q) ||
        row.donor_name.toLowerCase().includes(q) ||
        row.donor_email.toLowerCase().includes(q) ||
        row.program_title.toLowerCase().includes(q)
      );
    });
  }, [donations, statusFilter, programFilter, search]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, row) => sum + row.amount, 0),
    [filtered],
  );

  const exportUrl = `/api/admin/donations/export?status=${encodeURIComponent(
    statusFilter,
  )}&program=${encodeURIComponent(programFilter)}`;

  return (
    <div className="space-y-5">
      {/* Filter & Export Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari Order ID, nama wakif, email..."
              className="min-h-10 w-full rounded-xl border border-[var(--border-subtle)] py-2 pr-3 pl-9 text-sm"
            />
          </div>

          <select
            aria-label="Filter status Midtrans"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-10 rounded-xl border border-[var(--border-subtle)] bg-white px-3 text-sm"
          >
            <option value="all">Semua Status</option>
            <option value="settlement">Settlement (Lunas)</option>
            <option value="pending">Pending</option>
            <option value="expire">Expire</option>
            <option value="cancel">Cancel</option>
            <option value="deny">Deny</option>
          </select>

          <select
            aria-label="Filter program"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="min-h-10 rounded-xl border border-[var(--border-subtle)] bg-white px-3 text-sm"
          >
            <option value="all">Semua Program</option>
            {programs.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPii((v) => !v)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 text-xs font-bold text-[var(--brand-subuh)] hover:bg-slate-50"
          >
            {showPii ? (
              <>
                <EyeOff className="h-4 w-4" /> Sembunyikan Kontak
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" /> Tampilkan Kontak Wakif
              </>
            )}
          </button>

          {canExportCsv ? (
            <a
              href={exportUrl}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--brand-primary-dark)]"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </a>
          ) : null}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>
          Menampilkan <strong>{filtered.length}</strong> transaksi
        </span>
        <span className="tabular-nums font-bold text-[var(--brand-subuh)]">
          Subtotal tampilan: {formatRupiah(filteredTotal)}
        </span>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-xs uppercase text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Order ID &amp; Waktu</th>
              <th className="px-4 py-3">Wakif</th>
              <th className="px-4 py-3">Program</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-[var(--text-muted)]"
                >
                  Belum ada transaksi yang sesuai filter.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-mono text-xs font-bold text-[var(--brand-subuh)]">
                      {row.order_id}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {formatDateTimeWib(row.paid_at ?? row.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-semibold">
                      {row.donor_name}
                      {row.is_anonymous ? (
                        <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">
                          Anonim publik
                        </span>
                      ) : null}
                    </div>
                    {showPii ? (
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {row.donor_email} • {row.donor_phone}
                      </div>
                    ) : (
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Kontak disembunyikan (UU PDP)
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium">{row.program_title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      {row.payment_type ? (
                        <span className="text-xs uppercase text-[var(--text-muted)]">
                          {row.payment_type}
                        </span>
                      ) : null}
                      {row.referral_code ? (
                        <span className="rounded bg-[var(--brand-primary-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--brand-primary)]">
                          Ref: {row.referral_code}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-right align-top font-bold text-[var(--brand-primary)]">
                    {formatRupiah(row.amount)}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                        STATUS_STYLES[row.status] ??
                        "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
