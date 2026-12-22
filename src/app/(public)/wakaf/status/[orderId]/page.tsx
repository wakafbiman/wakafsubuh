import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DonationStatusActions } from "@/components/DonationStatusActions";
import { ReminderForm } from "@/components/ReminderForm";
import { getActivePrograms } from "@/lib/data";
import { formatDateTimeWib, formatRupiah } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Status & Bukti Wakaf",
  robots: { index: false, follow: false },
};

interface StatusPageProps {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ state?: string }>;
}

export default async function DonationStatusPage({
  params,
  searchParams,
}: StatusPageProps) {
  const { orderId } = await params;
  const { state } = await searchParams;
  const [programs, supabaseAdmin] = await Promise.all([
    getActivePrograms(),
    Promise.resolve(createSupabaseAdminClient()),
  ]);

  let record: {
    order_id: string;
    donor_name: string;
    donor_email: string;
    donor_phone: string;
    amount: number;
    status: string;
    payment_type: string | null;
    paid_at: string | null;
    created_at: string;
    program_slug: string;
    program_title: string;
  } | null = null;

  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from("donations")
      .select(
        "order_id, donor_name, donor_email, donor_phone, amount, status, payment_type, paid_at, created_at, programs(slug, title)",
      )
      .eq("order_id", orderId)
      .maybeSingle();

    if (data) {
      const programRecord = Array.isArray(data.programs)
        ? data.programs[0]
        : data.programs;
      const prog = programRecord as { slug?: string; title?: string } | null;
      record = {
        order_id: data.order_id,
        donor_name: data.donor_name,
        donor_email: data.donor_email,
        donor_phone: data.donor_phone,
        amount: Number(data.amount),
        status: data.status,
        payment_type: data.payment_type,
        paid_at: data.paid_at,
        created_at: data.created_at,
        program_slug: prog?.slug ?? "wakaf-produktif",
        program_title: prog?.title ?? "Wakaf Subuh",
      };
    }
  }

  const effectiveStatus =
    record?.status ?? (state === "success" ? "settlement" : "pending");
  const isSettled = effectiveStatus === "settlement";
  const isFailed = ["expire", "cancel", "deny"].includes(effectiveStatus);

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-12">
      {/* Main Receipt / Status Card */}
      <div className="space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          {isSettled ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
          ) : isFailed ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            </span>
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Clock className="h-7 w-7" aria-hidden="true" />
            </span>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {isSettled
                ? "Bukti Wakaf Uang Terverifikasi"
                : isFailed
                  ? "Transaksi Tidak Terselesaikan"
                  : "Menunggu Konfirmasi Pembayaran"}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[var(--brand-subuh)]">
              {isSettled
                ? "Jazakallahu Khairan, Wakaf Anda Diterima"
                : isFailed
                  ? "Pembayaran Kadaluarsa / Dibatalkan"
                  : "Selesaikan Pembayaran Wakaf Anda"}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {isSettled
                ? "Semoga Allah SWT membalas dengan pahala jariyah yang terus mengalir dan keberkahan bagi keluarga Anda."
                : isFailed
                  ? "Anda dapat mengulangi penunaian wakaf kapan saja dengan mudah."
                  : "Jika Anda sudah melakukan pembayaran via QRIS atau Virtual Account, status akan diperbarui otomatis dalam beberapa detik."}
            </p>
          </div>
        </div>

        <dl className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-5 text-sm">
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-[var(--text-muted)]">ID Transaksi</dt>
            <dd className="font-mono font-bold text-[var(--brand-subuh)]">
              {orderId}
            </dd>
          </div>
          {record ? (
            <>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--text-muted)]">Program Wakaf</dt>
                <dd className="font-bold">{record.program_title}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--text-muted)]">Nominal Wakaf</dt>
                <dd className="tabular-nums text-base font-extrabold text-[var(--brand-primary)]">
                  {formatRupiah(record.amount)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--text-muted)]">Status</dt>
                <dd className="font-bold uppercase">{record.status}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--text-muted)]">Waktu (WIB)</dt>
                <dd>{formatDateTimeWib(record.paid_at ?? record.created_at)}</dd>
              </div>
            </>
          ) : null}
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-[var(--text-muted)]">Pengelola (Nazhir)</dt>
            <dd className="text-right font-semibold">
              {SITE_CONFIG.organization.legalName}
            </dd>
          </div>
        </dl>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          Bukti wakaf otomatis dikirim ke email &amp; WhatsApp Anda setelah pembayaran terkonfirmasi.
        </div>

        <DonationStatusActions
          status={effectiveStatus}
          programTitle={record?.program_title ?? "Wakaf Subuh"}
        />

        {isFailed ? (
          <div className="no-print">
            <Link
              href={
                record
                  ? `/?program=${encodeURIComponent(record.program_slug)}&amount=${record.amount}#form-wakaf`
                  : "/#form-wakaf"
              }
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--brand-dawn)] px-5 py-2.5 text-sm font-bold text-white"
            >
              Ulangi Wakaf dengan Data yang Sama
            </Link>
          </div>
        ) : null}
      </div>

      {/* 1-Tap Pre-Filled Wakaf Subuh Reminder Opt-In */}
      <div className="no-print">
        <ReminderForm
          programs={programs}
          defaultName={record?.donor_name}
          defaultEmail={record?.donor_email}
          defaultPhone={record?.donor_phone}
          defaultProgramSlug={record?.program_slug}
          defaultAmount={record?.amount ?? 25_000}
          compact
        />
      </div>

      <div className="no-print text-center">
        <Link
          href="/"
          className="text-sm font-bold text-[var(--brand-primary)] hover:underline"
        >
          ← Kembali ke Beranda Wakaf Subuh
        </Link>
      </div>
    </div>
  );
}
