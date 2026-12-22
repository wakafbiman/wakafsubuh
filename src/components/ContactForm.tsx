"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengirim pesan.");
        return;
      }
      setSuccessMsg(data.message || "Terima kasih! Pesan Anda telah kami terima.");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setErrorMsg("Gangguan koneksi. Silakan hubungi kami via WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-7"
    >
      <div>
        <h2 className="text-lg font-extrabold text-[var(--brand-subuh)]">
          Kirim Pesan ke Tim Nazhir
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Untuk pertanyaan wakaf perusahaan, wakaf kolektif, atau konfirmasi transaksi.
        </p>
      </div>

      {successMsg ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <p>{successMsg}</p>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-semibold">
            Nama Lengkap
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Anda"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-xs font-semibold">
            Nomor WhatsApp (Opsional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold">
            Alamat Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contact-subject" className="block text-xs font-semibold">
            Subjek
          </label>
          <input
            id="contact-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Misal: Konsultasi Wakaf Produktif"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold">
          Pesan Anda
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan pertanyaan atau kebutuhan Anda..."
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm"
        />
      </div>

      {errorMsg ? (
        <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-primary-dark)] disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? "Mengirim pesan..." : "Kirim Pesan"}
      </button>
    </form>
  );
}
