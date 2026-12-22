import type { Metadata } from "next";
import Link from "next/link";
import { formatDateTimeWib, formatRupiah } from "@/lib/format";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Status & Bukti Wakaf",
  robots: { index: false, follow: false },
};

interface StatusPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function DonationStatusPage({ params }: StatusPageProps) {
  const { orderId } = await params;
  const supabaseAdmin = createSupabaseAdminClient();

  let record: {
    order_id: string;
    amount: number;
    status: string;
    paid_at: string | null;
    created_at: string;
    program_title: string;
  } | null = null;

  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from("donations")
      .select("order_id, amount, status, paid_at, created_at, programs(title)")
      .eq("order_id", orderId)
      .maybeSingle();

    if (data) {
      const programRecord = Array.isArray(data.programs)
        ? data.programs[0]
        : data.programs;
      record = {
        order_id: data.order_id,
        amount: Number(data.amount),
        status: data.status,
        paid_at: data.paid_at,
        created_at: data.created_at,
        program_title:
          (programRecord as { title?: string } | null)?.title ?? "Wakaf Subuh",
      };
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">
          {record?.status === "settlement"
            ? "Jazakallahu Khairan — Wakaf Diterima"
            : "Status Transaksi Wakaf"}
        </h1>

        {record ? (
          <dl className="divide-y divide-[var(--border-subtle)] text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-muted)]">ID Transaksi</dt>
              <dd className="font-mono font-semibold">{record.order_id}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-muted)]">Program</dt>
              <dd className="font-semibold">{record.program_title}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-muted)]">Nominal</dt>
              <dd className="font-bold text-[var(--brand-primary)]">
                {formatRupiah(record.amount)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-muted)]">Status</dt>
              <dd className="font-semibold uppercase">{record.status}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-muted)]">Waktu</dt>
              <dd>{formatDateTimeWib(record.paid_at ?? record.created_at)}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Transaksi <code>{orderId}</code> sedang diverifikasi. Bukti wakaf otomatis dikirim ke email dan WhatsApp Anda begitu pembayaran terkonfirmasi.
          </p>
        )}

        <div className="rounded-xl bg-teal-50 p-4 text-sm">
          <p className="font-semibold text-[var(--brand-primary)]">
            Ingin rutin berwakaf setiap Subuh?
          </p>
          <p className="mt-1 text-[var(--text-muted)]">
            Aktifkan pengingat Wakaf Subuh otomatis via WhatsApp atau Email.
          </p>
          <Link
            href="/pengingat-subuh"
            className="mt-3 inline-block rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white"
          >
            Atur Pengingat Subuh
          </Link>
        </div>

        <Link
          href="/"
          className="inline-block text-sm font-semibold text-[var(--brand-primary)] hover:underline"
        >
          ← Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
