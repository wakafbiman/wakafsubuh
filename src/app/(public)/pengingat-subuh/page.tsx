import { BellRing, Clock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { ReminderForm } from "@/components/ReminderForm";
import { getActivePrograms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pengingat Wakaf Subuh",
  description:
    "Aktifkan pengingat rutin Wakaf Subuh pukul 04:30 WIB via WhatsApp atau Email dengan tautan wakaf cepat 1-klik.",
};

export default async function PengingatSubuhPage() {
  const programs = await getActivePrograms();

  return (
    <div>
      <section className="dawn-hero text-white">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F6E3C5]">
            <Clock className="h-3.5 w-3.5 text-[#F6C27F]" aria-hidden="true" />
            Rutin Setiap 04:30 WIB
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Pengingat Wakaf Subuh
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
            Bangun kebiasaan mulia berwakaf di waktu fajar. Pilih program, nominal niat, dan kanal pengingat (WhatsApp atau Email)—kami kirimkan tautan cepat 1-klik tanpa mengganggu kenyamanan Anda.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-[var(--brand-subuh)]">
            Cara Kerja Pengingat Subuh
          </h2>
          <ol className="space-y-4 text-sm text-[var(--text-muted)]">
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-xs font-bold text-[var(--brand-primary)]">
                1
              </span>
              <div>
                <p className="font-bold text-[var(--text-primary)]">Pilih Jadwal &amp; Nominal</p>
                <p>Tentukan pengingat harian, setiap Jumat Subuh, atau bulanan mulai Rp10.000.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-dawn-soft)] text-xs font-bold text-[#B45309]">
                2
              </span>
              <div>
                <p className="font-bold text-[var(--text-primary)]">Terima Pesan Lembut di Waktu Subuh</p>
                <p>Pesan WhatsApp/Email dikirim tepat waktu disertai tautan yang langsung mengisi program &amp; nominal pilihan Anda.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-xs font-bold text-[var(--brand-primary)]">
                3
              </span>
              <div>
                <p className="font-bold text-[var(--text-primary)]">Kendali Penuh &amp; Bebas Berhenti</p>
                <p>Setiap pesan dilengkapi tautan berhenti berlangganan 1-klik kapan pun Anda inginkan.</p>
              </div>
            </li>
          </ol>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            <p>
              Nomor WhatsApp dan email Anda hanya digunakan untuk pengiriman pengingat ini dan dilindungi sesuai Kebijakan Privasi UU PDP.
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#F3D7B3] bg-[var(--brand-dawn-soft)] p-4 text-xs text-[#92400E]">
            <BellRing className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Tidak ada pemotongan saldo otomatis—Anda tetap berwakaf secara sadar dan ikhlas setiap pagi.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ReminderForm programs={programs} />
        </div>
      </div>
    </div>
  );
}
