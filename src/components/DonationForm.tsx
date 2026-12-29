"use client";

import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
import { type ActiveReferralInfo, normalizeReferralCode } from "@/lib/referral";
import { SITE_CONFIG } from "@/lib/site-config";
import type { Program } from "@/lib/types";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

interface DonationFormProps {
  programs: Program[];
  defaultProgramSlug?: string;
  defaultAmount?: number;
  referredVolunteer?: ActiveReferralInfo | null;
}

const SNAP_SCRIPT_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.startsWith("Mid-")
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

export function DonationForm({
  programs,
  defaultProgramSlug,
  defaultAmount,
  referredVolunteer = null,
}: DonationFormProps) {
  const router = useRouter();
  const initialSlug =
    defaultProgramSlug && programs.some((p) => p.slug === defaultProgramSlug)
      ? defaultProgramSlug
      : programs[0]?.slug || "";

  const [programSlug, setProgramSlug] = useState(initialSlug);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [amount, setAmount] = useState<string>(
    defaultAmount && defaultAmount >= SITE_CONFIG.donation.minAmount
      ? String(defaultAmount)
      : "50000",
  );
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorPrayer, setDonorPrayer] = useState("");
  const [manualReferralCode, setManualReferralCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const numericAmount = Number(amount);
  const displayCtaAmount =
    Number.isFinite(numericAmount) && numericAmount >= SITE_CONFIG.donation.minAmount
      ? formatRupiah(numericAmount)
      : formatRupiah(SITE_CONFIG.donation.minAmount);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < SITE_CONFIG.donation.minAmount
    ) {
      setErrorMessage(
        `Minimal wakaf adalah ${formatRupiah(SITE_CONFIG.donation.minAmount)}.`,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug,
          donorName,
          donorEmail,
          donorPhone,
          amount: Math.round(numericAmount),
          isAnonymous,
          donorPrayer,
          referralCode: referredVolunteer
            ? referredVolunteer.code
            : normalizeReferralCode(manualReferralCode),
        }),
      });

      const data = (await response.json()) as {
        orderId?: string;
        snapToken?: string;
        redirectUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.orderId) {
        setErrorMessage(
          data.error || "Gagal memproses transaksi wakaf. Silakan periksa data Anda.",
        );
        return;
      }

      const statusPath = `/wakaf/status/${encodeURIComponent(data.orderId)}`;

      if (data.snapToken && typeof window !== "undefined" && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => router.push(`${statusPath}?state=success`),
          onPending: () => router.push(`${statusPath}?state=pending`),
          onError: () =>
            setErrorMessage(
              "Pembayaran tidak dapat diselesaikan. Silakan coba kembali atau pilih metode lain.",
            ),
          onClose: () => router.push(`${statusPath}?state=pending`),
        });
      } else if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        router.push(statusPath);
      }
    } catch {
      setErrorMessage(
        "Terjadi gangguan koneksi. Silakan periksa internet Anda dan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ? (
        <Script
          src={SNAP_SCRIPT_URL}
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="afterInteractive"
        />
      ) : null}

      <form
        id="form-wakaf"
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-[var(--text-primary)] shadow-2xl sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--brand-subuh)]">
              Tunaikan Wakaf Sekarang
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Proses cepat &lt; 30 detik • QRIS, E-Wallet &amp; Virtual Account
            </p>
          </div>
          <span className="rounded-full bg-[var(--brand-dawn-soft)] px-3 py-1 text-xs font-bold text-[#B45309]">
            Min. {formatRupiah(SITE_CONFIG.donation.minAmount)}
          </span>
        </div>

        {/* Step 1: Program & Nominal */}
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="wakaf-program"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]"
            >
              1. Pilih Program Wakaf
            </label>
            <select
              id="wakaf-program"
              value={programSlug}
              onChange={(e) => setProgramSlug(e.target.value)}
              required
              className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            >
              {programs.map((program) => (
                <option key={program.id} value={program.slug}>
                  {program.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
              2. Pilih Nominal Wakaf
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SITE_CONFIG.donation.presets.map((preset) => {
                const isSelected = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`tabular-nums min-h-12 cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                      isSelected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-sm"
                        : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)]"
                    }`}
                  >
                    {formatRupiah(preset)}
                  </button>
                );
              })}
            </div>

            <label
              htmlFor="wakaf-amount"
              className="mt-3 block text-xs font-semibold text-[var(--text-muted)]"
            >
              Atau masukkan nominal lain (Rp)
            </label>
            <input
              id="wakaf-amount"
              type="number"
              inputMode="numeric"
              min={SITE_CONFIG.donation.minAmount}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="tabular-nums mt-1 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-semibold focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>
        </div>

        {/* Step 2: Wakif Details */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <span className="block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            3. Data Wakif (Untuk Bukti Wakaf)
          </span>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wakaf-name" className="block text-xs font-semibold text-[var(--text-primary)]">
                Nama Lengkap
              </label>
              <input
                id="wakaf-name"
                type="text"
                autoComplete="name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Nama lengkap Anda"
                required
                className="mt-1 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>

            <div>
              <label htmlFor="wakaf-phone" className="block text-xs font-semibold text-[var(--text-primary)]">
                Nomor WhatsApp
              </label>
              <input
                id="wakaf-phone"
                type="tel"
                autoComplete="tel"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
                className="mt-1 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="wakaf-email" className="block text-xs font-semibold text-[var(--text-primary)]">
              Email (bukti wakaf dikirim otomatis)
            </label>
            <input
              id="wakaf-email"
              type="email"
              autoComplete="email"
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="mt-1 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>

          <div>
            <label htmlFor="wakaf-prayer" className="block text-xs font-semibold text-[var(--text-primary)]">
              Doa atau Niat Wakaf (Opsional)
            </label>
            <textarea
              id="wakaf-prayer"
              rows={2}
              maxLength={300}
              value={donorPrayer}
              onChange={(e) => setDonorPrayer(e.target.value)}
              placeholder="Tuliskan doa terbaik untuk keluarga atau orang tua..."
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-muted)]">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--brand-primary)]"
            />
            Sembunyikan nama saya di daftar publik (tampilkan sebagai &ldquo;Hamba Allah&rdquo;)
          </label>

          {/* Volunteer Referral Attribution (Option A: locked when from link/cookie, optional manual input otherwise) */}
          {referredVolunteer ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-primary-soft)] px-3.5 py-2.5 text-xs">
              <UserCheck className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-bold text-[var(--brand-subuh)]">
                  Didampingi Relawan: {referredVolunteer.fullName}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Kode Referral:{" "}
                  <span className="font-mono font-bold text-[var(--brand-primary)]">
                    {referredVolunteer.code}
                  </span>{" "}
                  • Tim {referredVolunteer.teamName}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="wakaf-referral"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Kode Relawan / Duta Wakaf (Opsional)
              </label>
              <input
                id="wakaf-referral"
                type="text"
                maxLength={32}
                value={manualReferralCode}
                onChange={(e) =>
                  setManualReferralCode(e.target.value.toUpperCase())
                }
                placeholder="Contoh: WSC001-101"
                className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 font-mono text-xs uppercase focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>
          )}
        </div>

        {/* Ikrar Wakaf Uang Note */}
        <p className="rounded-xl bg-[var(--surface-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
          <strong className="text-[var(--brand-subuh)]">Ikrar Wakaf Uang:</strong> Dengan melanjutkan, saya berniat menunaikan wakaf uang secara ikhlas untuk dikelola oleh Nazhir Wakaf Yayasan BIMAN sesuai syariah.
        </p>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-12 w-full cursor-pointer rounded-xl bg-[var(--brand-dawn)] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[var(--brand-dawn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            "Menghubungkan ke Midtrans..."
          ) : (
            <>
              Lanjut Pembayaran •{" "}
              <span className="tabular-nums">{displayCtaAmount}</span>
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            Data kontak dilindungi UU PDP
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            Terverifikasi Midtrans
          </span>
        </div>
      </form>
    </>
  );
}
