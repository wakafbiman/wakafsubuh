"use client";

import { ArrowRight, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";
import type { Program, ProgramCategory } from "@/lib/types";

interface ProgramCatalogProps {
  programs: Program[];
  showFilter?: boolean;
}

export function ProgramCatalog({
  programs,
  showFilter = true,
}: ProgramCatalogProps) {
  const [filter, setFilter] = useState<"all" | ProgramCategory>("all");

  const filtered =
    filter === "all"
      ? programs
      : programs.filter((program) => program.category === filter);

  return (
    <div className="space-y-6">
      {showFilter ? (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter kategori program wakaf"
        >
          {[
            { id: "all", label: "Semua Program" },
            { id: "sosial", label: "Wakaf Sosial" },
            { id: "produktif", label: "Wakaf Produktif" },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id as "all" | ProgramCategory)}
                className={`min-h-10 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[var(--brand-subuh)] text-white shadow-sm"
                    : "border border-[var(--border-subtle)] bg-white text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((program) => {
          const pct = calculateProgressPercent(
            program.collected_amount,
            program.target_amount,
          );
          const isProduktif = program.category === "produktif";
          const topMetric = program.impact_metrics[0];

          return (
            <article
              key={program.id}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      isProduktif
                        ? "bg-[var(--brand-dawn-soft)] text-[#B45309]"
                        : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                    }`}
                  >
                    Wakaf {isProduktif ? "Produktif" : "Sosial"}
                  </span>
                  {topMetric ? (
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      {topMetric.value}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 text-xl font-extrabold text-[var(--brand-subuh)]">
                  {program.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {program.summary}
                </p>
              </div>

              <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isProduktif
                          ? "bg-[var(--brand-dawn)]"
                          : "bg-[var(--brand-primary)]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="tabular-nums mt-2 flex items-baseline justify-between text-xs">
                    <span className="font-bold text-[var(--brand-primary)]">
                      {formatRupiah(program.collected_amount)}
                    </span>
                    <span className="font-semibold text-[var(--text-muted)]">
                      {pct}% dari {formatRupiah(program.target_amount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="tabular-nums font-semibold">
                      {program.donor_count.toLocaleString("id-ID")}
                    </span>{" "}
                    wakif
                  </span>

                  <Link
                    href={`/program/${program.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-primary)] transition group-hover:gap-1.5"
                  >
                    Wakaf Sekarang
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
