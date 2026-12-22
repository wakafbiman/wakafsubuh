import type { Metadata } from "next";
import Link from "next/link";
import { getActivePrograms } from "@/lib/data";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Program Wakaf",
  description:
    "Daftar program Wakaf Sosial dan Wakaf Produktif Nazhir Wakaf BIMAN Foundation lengkap dengan progres penghimpunan.",
};

export default async function ProgramListPage() {
  const programs = await getActivePrograms();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold">Program Wakaf Kami</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Pilih program Wakaf Sosial maupun Wakaf Produktif dengan pelaporan dampak berkala.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {programs.map((program) => {
          const pct = calculateProgressPercent(
            program.collected_amount,
            program.target_amount,
          );
          return (
            <article
              key={program.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-6"
            >
              <div>
                <span className="text-xs font-semibold uppercase text-[var(--brand-primary)]">
                  Wakaf {program.category}
                </span>
                <h2 className="mt-1 text-xl font-bold">{program.title}</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {program.summary}
                </p>
              </div>
              <div className="mt-6 space-y-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-[var(--text-muted)]">
                  <span>{formatRupiah(program.collected_amount)}</span>
                  <span>Target {formatRupiah(program.target_amount)}</span>
                </div>
                <Link
                  href={`/program/${program.slug}`}
                  className="mt-3 block rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  Wakaf untuk Program Ini
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
