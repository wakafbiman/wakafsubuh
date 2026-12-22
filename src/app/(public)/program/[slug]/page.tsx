import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DonationForm } from "@/components/DonationForm";
import { getActivePrograms, getProgramBySlug } from "@/lib/data";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";

interface ProgramDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProgramDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return { title: "Program Tidak Ditemukan" };
  return {
    title: program.title,
    description: program.summary,
  };
}

export default async function ProgramDetailPage({ params }: ProgramDetailProps) {
  const { slug } = await params;
  const [program, programs] = await Promise.all([
    getProgramBySlug(slug),
    getActivePrograms(),
  ]);

  if (!program) notFound();

  const pct = calculateProgressPercent(
    program.collected_amount,
    program.target_amount,
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <span className="text-xs font-semibold uppercase text-[var(--brand-primary)]">
          Wakaf {program.category}
        </span>
        <h1 className="text-3xl font-extrabold">{program.title}</h1>
        <p className="text-base text-[var(--text-muted)]">{program.summary}</p>

        <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <div className="flex justify-between text-sm font-semibold">
            <span>Terkumpul: {formatRupiah(program.collected_amount)}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[var(--brand-primary)]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Target: {formatRupiah(program.target_amount)} • {program.donor_count} Wakif
          </p>
        </div>

        {program.impact_metrics.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {program.impact_metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-[var(--border-subtle)] bg-white p-4"
              >
                <p className="text-xl font-bold text-[var(--brand-primary)]">
                  {metric.value}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{metric.label}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="lg:col-span-5">
        <DonationForm programs={programs} defaultProgramSlug={program.slug} />
      </div>
    </div>
  );
}
