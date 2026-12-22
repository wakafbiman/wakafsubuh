"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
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
}

const SNAP_SCRIPT_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.startsWith("Mid-")
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

export function DonationForm({
  programs,
  defaultProgramSlug,
  defaultAmount,
}: DonationFormProps) {
  const router = useRouter();
  const [programSlug, setProgramSlug] = useState(
    defaultProgramSlug || programs[0]?.slug || "",
  );
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [amount, setAmount] = useState<string>(
    defaultAmount ? String(defaultAmount) : "50000",
  );
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorPrayer, setDonorPrayer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < SITE_CONFIG.donation.minAmount) {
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
          amount: numericAmount,
          isAnonymous,
          donorPrayer,
        }),
      });

      const data = (await response.json()) as {
        orderId?: string;
        snapToken?: string;
        redirectUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.orderId) {
        setErrorMessage(data.error || "Gagal memproses transaksi wakaf.");
        return;
      }

      const statusPath = `/wakaf/status/${encodeURIComponent(data.orderId)}`;

      if (data.snapToken && typeof window !== "undefined" && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => router.push(`${statusPath}?state=success`),
          onPending: () => router.push(`${statusPath}?state=pending`),
          onError: () =>
            setErrorMessage("Pembayaran gagal diproses. Silakan coba kembali."),
          onClose: () => router.push(`${statusPath}?state=pending`),
        });
      } else if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        router.push(statusPath);
      }
    } catch {
      setErrorMessage("Terjadi gangguan koneksi. Silakan coba beberapa saat lagi.");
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
        className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm"
      >
        <div>
          <h2 className="text-lg font-bold">Tunaikan Wakaf Subuh</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Mulai dari {formatRupiah(SITE_CONFIG.donation.minAmount)} • Pembayaran terverifikasi Midtrans
          </p>
        </div>

        <div>
          <label htmlFor="wakaf-program" className="block text-sm font-medium">
            Program Wakaf
          </label>
          <select
            id="wakaf-program"
            value={programSlug}
            onChange={(e) => setProgramSlug(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
          >
            {programs.map((program) => (
              <option key={program.id} value={program.slug}>
                {program.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-sm font-medium">Pilih Nominal Cepat</span>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SITE_CONFIG.donation.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                  Number(amount) === preset
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                    : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                {formatRupiah(preset)}
              </button>
            ))}
          </div>
          <label htmlFor="wakaf-amount" className="mt-3 block text-sm font-medium">
            Atau Nominal Lain (Rp)
          </label>
          <input
            id="wakaf-amount"
            type="number"
            min={SITE_CONFIG.donation.minAmount}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="wakaf-name" className="block text-sm font-medium">
              Nama Lengkap
            </label>
            <input
              id="wakaf-name"
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Nama Anda"
              required
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="wakaf-phone" className="block text-sm font-medium">
              Nomor WhatsApp
            </label>
            <input
              id="wakaf-phone"
              type="tel"
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              required
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="wakaf-email" className="block text-sm font-medium">
            Email (untuk bukti wakaf)
          </label>
          <input
            id="wakaf-email"
            type="email"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            placeholder="nama@email.com"
            required
            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="wakaf-prayer" className="block text-sm font-medium">
            Doa atau Niat Wakaf (Opsional)
          </label>
          <textarea
            id="wakaf-prayer"
            rows={2}
            maxLength={300}
            value={donorPrayer}
            onChange={(e) => setDonorPrayer(e.target.value)}
            placeholder="Tuliskan doa terbaik Anda..."
            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--border-subtle)]"
          />
          Sembunyikan nama saya di daftar publik (tampilkan sebagai &ldquo;Hamba Allah&rdquo;)
        </label>

        {errorMessage ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full cursor-pointer rounded-lg bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Memproses transaksi..." : "Lanjutkan Pembayaran Wakaf"}
        </button>
      </form>
    </>
  );
}
