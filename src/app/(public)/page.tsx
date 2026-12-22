import Link from "next/link";
import { DonationForm } from "@/components/DonationForm";
import {
  getActivePrograms,
  getPublishedArticles,
  getRecentPublicDonations,
  getWakafStats,
} from "@/lib/data";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";

interface HomePageProps {
  searchParams: Promise<{ program?: string; amount?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const [programs, stats, recentDonations, articles] = await Promise.all([
    getActivePrograms(),
    getWakafStats(),
    getRecentPublicDonations(6),
    getPublishedArticles(3),
  ]);

  const defaultAmount = params.amount ? Number(params.amount) : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12">
      {/* Hero + Instant Wakaf Form (Wireframe ready for Phase 2 UI/UX redesign) */}
      <section className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <p className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
            {SITE_CONFIG.organization.bwiRegistrationNote}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Awali Pagi dengan Keberkahan Wakaf Subuh
          </h1>
          <p className="text-base text-[var(--text-muted)]">
            {SITE_CONFIG.description}
          </p>

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Total Wakaf Terkumpul
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--brand-primary)]">
                {formatRupiah(stats.total_collected)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Transaksi Wakaf Terverifikasi
              </p>
              <p className="mt-1 text-2xl font-bold">
                {stats.total_donations.toLocaleString("id-ID")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/pengingat-subuh"
              className="rounded-lg border border-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-teal-50"
            >
              Aktifkan Pengingat Wakaf Subuh
            </Link>
            <Link
              href="/laporan"
              className="rounded-lg border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Lihat Laporan Transparansi
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <DonationForm
            programs={programs}
            defaultProgramSlug={params.program}
            defaultAmount={defaultAmount}
          />
        </div>
      </section>

      {/* Program Progress Section */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">Program Wakaf Unggulan</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Pantau progres penghimpunan dan dampak setiap program wakaf secara transparan.
            </p>
          </div>
          <Link
            href="/program"
            className="text-sm font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Lihat semua program →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {programs.slice(0, 6).map((program) => {
            const pct = calculateProgressPercent(
              program.collected_amount,
              program.target_amount,
            );
            return (
              <article
                key={program.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-5"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-primary)]">
                    Wakaf {program.category}
                  </span>
                  <h3 className="mt-1 text-lg font-bold">{program.title}</h3>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    {program.summary}
                  </p>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>Terkumpul {formatRupiah(program.collected_amount)}</span>
                    <span>{pct}%</span>
                  </div>
                  <Link
                    href={`/program/${program.slug}`}
                    className="mt-2 inline-block text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Detail &amp; Wakaf →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent Donations (Zero PII) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Wakaf Terkini</h2>
        {recentDonations.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
            Hubungkan Supabase untuk menampilkan daftar wakaf terkini secara real-time (tanpa data pribadi wakif).
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentDonations.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{item.display_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.program_title}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-[var(--brand-primary)]">
                    {formatRupiah(item.amount)}
                  </p>
                </div>
                {item.donor_prayer ? (
                  <p className="mt-2 text-xs italic text-[var(--text-muted)]">
                    &ldquo;{item.donor_prayer}&rdquo;
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Kabar Wakaf Terkini */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Kabar Wakaf Terkini</h2>
          <Link
            href="/kabar"
            className="text-sm font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Semua kabar →
          </Link>
        </div>
        {articles.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
            Artikel penyaluran dan berita wakaf akan tampil di sini setelah dipublikasikan melalui Admin Dashboard.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-white p-5"
              >
                <h3 className="font-bold">{article.title}</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {article.excerpt}
                </p>
                <Link
                  href={`/kabar/${article.slug}`}
                  className="mt-3 inline-block text-sm font-semibold text-[var(--brand-primary)]"
                >
                  Baca selengkapnya →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
