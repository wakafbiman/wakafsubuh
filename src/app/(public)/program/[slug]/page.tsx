import { ArrowLeft, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DonationForm } from "@/components/DonationForm";
import { getActivePrograms, getProgramBySlug } from "@/lib/data";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";
import { resolveActiveReferral } from "@/lib/referral.server";
import { SITE_CONFIG } from "@/lib/site-config";

interface ProgramDetailProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string; amount?: string }>;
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

export default async function ProgramDetailPage({
  params,
  searchParams,
}: ProgramDetailProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [program, programs, referredVolunteer] = await Promise.all([
    getProgramBySlug(slug),
    getActivePrograms(),
    resolveActiveReferral(query.ref),
  ]);

  if (!program) notFound();

  const pct = calculateProgressPercent(
    program.collected_amount,
    program.target_amount,
  );
  const isProduktif = program.category === "produktif";

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <Link
        href="/program"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Semua Program
      </Link>

      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <span
            className={`inline-block rounded-lg px-3 py-1 text-xs font-bold ${
              isProduktif
                ? "bg-[var(--brand-dawn-soft)] text-[#B45309]"
                : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
            }`}
          >
            Wakaf {isProduktif ? "Produktif" : "Sosial"}
          </span>

          <h1 className="text-3xl font-extrabold text-[var(--brand-subuh)] sm:text-4xl">
            {program.title}
          </h1>

          <p className="text-base leading-relaxed text-[var(--text-muted)]">
            {program.summary}
          </p>

          {/* Progress Card */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
            <div className="tabular-nums flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Dana Wakaf Terkumpul
                </p>
                <p className="text-2xl font-extrabold text-[var(--brand-primary)]">
                  {formatRupiah(program.collected_amount)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--text-muted)]">
                  Target {formatRupiah(program.target_amount)}
                </p>
                <p className="text-sm font-bold text-[var(--brand-subuh)]">
                  {pct}% tercapai
                </p>
              </div>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  isProduktif
                    ? "bg-[var(--brand-dawn)]"
                    : "bg-[var(--brand-primary)]"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <strong className="tabular-nums text-[var(--text-primary)]">
                  {program.donor_count.toLocaleString("id-ID")}
                </strong>{" "}
                wakif berpartisipasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                {SITE_CONFIG.organization.bwiRegistrationNote}
              </span>
            </div>
          </div>

          {/* Impact Metrics */}
          {program.impact_metrics.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {program.impact_metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm"
                >
                  <p className="text-lg font-extrabold text-[var(--brand-primary)]">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {/* Program Description */}
          {program.description ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <h2 className="text-lg font-bold text-[var(--brand-subuh)]">
                Tentang Program Ini
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)]">
                {program.description}
              </p>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-5">
          <DonationForm
            programs={programs}
            defaultProgramSlug={program.slug}
            defaultAmount={query.amount ? Number(query.amount) : undefined}
            referredVolunteer={referredVolunteer}
          />
        </div>
      </div>
    </div>
  );
}
