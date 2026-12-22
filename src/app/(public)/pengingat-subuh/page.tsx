import type { Metadata } from "next";
import { getActivePrograms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pengingat Wakaf Subuh",
  description:
    "Aktifkan pengingat rutin Wakaf Subuh via WhatsApp atau Email dengan tautan wakaf cepat 1-klik.",
};

export default async function PengingatSubuhPage() {
  const programs = await getActivePrograms();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold">Pengingat Wakaf Subuh</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Dapatkan pengingat lembut setiap Subuh (04:30 WIB) via WhatsApp atau Email berisi tautan wakaf cepat sesuai program pilihan Anda. (Terhubung ke <code>POST /api/reminders</code> — UI interaktif akan dipoles pada tahap UI/UX).
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
        <p className="font-semibold text-[var(--text-primary)]">
          Program tersedia untuk pengingat rutin:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {programs.map((p) => (
            <li key={p.id}>{p.title}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
