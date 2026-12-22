"use client";

import { BellRing, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { formatRupiah } from "@/lib/format";
import type { Program, ReminderChannel, ReminderFrequency } from "@/lib/types";

interface ReminderFormProps {
  programs: Program[];
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
  defaultProgramSlug?: string;
  defaultAmount?: number;
  compact?: boolean;
}

const REMINDER_AMOUNTS = [10_000, 25_000, 50_000, 100_000];

export function ReminderForm({
  programs,
  defaultName = "",
  defaultEmail = "",
  defaultPhone = "",
  defaultProgramSlug,
  defaultAmount = 25_000,
  compact = false,
}: ReminderFormProps) {
  const [donorName, setDonorName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [email, setEmail] = useState(defaultEmail);
  const [programSlug, setProgramSlug] = useState(
    defaultProgramSlug || programs[0]?.slug || "",
  );
  const [suggestedAmount, setSuggestedAmount] = useState(defaultAmount);
  const [frequency, setFrequency] = useState<ReminderFrequency>("daily");
  const [channel, setChannel] = useState<ReminderChannel>("whatsapp");
  const [preferredTimeWib, setPreferredTimeWib] = useState("04:30");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName,
          phone,
          email,
          programSlug,
          suggestedAmount,
          frequency,
          channel,
          preferredTimeWib,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan pengingat Subuh.");
        return;
      }

      setSuccessMsg(
        data.message ||
          "Alhamdulillah! Pengingat Wakaf Subuh Anda telah aktif.",
      );
    } catch {
      setErrorMsg("Gangguan jaringan. Silakan coba lagi beberapa saat.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (successMsg) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <p className="font-bold">Pengingat Wakaf Subuh Aktif</p>
            <p className="mt-1 text-sm text-emerald-800">{successMsg}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-4 rounded-2xl border border-[#F3D7B3] bg-white ${
        compact ? "p-5" : "p-6 sm:p-8 shadow-sm"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-dawn-soft)] text-[var(--brand-dawn)]">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold text-[var(--brand-subuh)]">
            {compact
              ? "Ingin Rutin Wakaf Setiap Subuh?"
              : "Atur Pengingat Wakaf Subuh Anda"}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Kami kirimkan pengingat lembut di waktu Subuh (WIB) berisi tautan wakaf cepat 1-klik. Bebas berhenti kapan saja.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="rem-name" className="block text-xs font-semibold">
            Nama Lengkap
          </label>
          <input
            id="rem-name"
            type="text"
            required
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            placeholder="Nama Anda"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="rem-program" className="block text-xs font-semibold">
            Program Pilihan
          </label>
          <select
            id="rem-program"
            value={programSlug}
            onChange={(e) => setProgramSlug(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2 text-sm"
          >
            {programs.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold">Nominal Niat Rutin</span>
        <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {REMINDER_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setSuggestedAmount(amt)}
              className={`tabular-nums min-h-11 cursor-pointer rounded-xl border px-2 py-2 text-xs font-bold transition ${
                suggestedAmount === amt
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              }`}
            >
              {formatRupiah(amt)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="rem-freq" className="block text-xs font-semibold">
            Frekuensi
          </label>
          <select
            id="rem-freq"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as ReminderFrequency)}
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
          >
            <option value="daily">Harian (Setiap Subuh)</option>
            <option value="weekly">Pekanan (Jumat Subuh)</option>
            <option value="monthly">Bulanan</option>
          </select>
        </div>

        <div>
          <label htmlFor="rem-channel" className="block text-xs font-semibold">
            Kanal Pengingat
          </label>
          <select
            id="rem-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as ReminderChannel)}
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="both">WhatsApp &amp; Email</option>
          </select>
        </div>

        <div>
          <label htmlFor="rem-time" className="block text-xs font-semibold">
            Jam Pengingat (WIB)
          </label>
          <select
            id="rem-time"
            value={preferredTimeWib}
            onChange={(e) => setPreferredTimeWib(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
          >
            <option value="04:30">04:30 WIB</option>
            <option value="05:00">05:00 WIB</option>
            <option value="05:30">05:30 WIB</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(channel === "whatsapp" || channel === "both") ? (
          <div>
            <label htmlFor="rem-phone" className="block text-xs font-semibold">
              Nomor WhatsApp
            </label>
            <input
              id="rem-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
            />
          </div>
        ) : null}

        {(channel === "email" || channel === "both") ? (
          <div>
            <label htmlFor="rem-email" className="block text-xs font-semibold">
              Alamat Email
            </label>
            <input
              id="rem-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
            />
          </div>
        ) : null}
      </div>

      {errorMsg ? (
        <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-12 w-full cursor-pointer rounded-xl bg-[var(--brand-subuh)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#114249] disabled:opacity-60"
      >
        {isSubmitting ? "Mengaktifkan..." : "Aktifkan Pengingat Wakaf Subuh"}
      </button>
    </form>
  );
}
