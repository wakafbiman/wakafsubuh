import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FileText,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DonationForm } from "@/components/DonationForm";
import { ProgramCatalog } from "@/components/ProgramCatalog";
import {
  getActivePrograms,
  getPublishedArticles,
  getRecentPublicDonations,
  getWakafStats,
} from "@/lib/data";
import { formatDateId, formatRupiah } from "@/lib/format";
import { resolveActiveReferral } from "@/lib/referral.server";
import { SITE_CONFIG } from "@/lib/site-config";

interface HomePageProps {
  searchParams: Promise<{ program?: string; amount?: string; ref?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const [programs, stats, recentDonations, articles, referredVolunteer] =
    await Promise.all([
      getActivePrograms(),
      getWakafStats(),
      getRecentPublicDonations(6),
      getPublishedArticles(3),
      resolveActiveReferral(params.ref),
    ]);

  const defaultAmount = params.amount ? Number(params.amount) : undefined;

  return (
    <div>
      {/* 1. CAHAYA FAJAR DAWN HERO + INSTANT WAKAF FORM */}
      <section className="dawn-hero text-white">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-6 lg:pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-bg)] p-2 shadow-md ring-2 ring-[#F9B715]/40">
                <Image
                  src="/logo.png"
                  alt="Logo Wakaf Subuh BIMAN"
                  width={44}
                  height={44}
                  priority
                  className="h-11 w-11 object-contain"
                />
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FEF3C7]">
                <ShieldCheck className="h-4 w-4 text-[#F9B715]" aria-hidden="true" />
                {SITE_CONFIG.organization.bwiRegistrationNote}
              </div>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Awali Pagi dengan Keberkahan{" "}
              <span className="text-[#F9B715]">Wakaf Subuh</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/85">
              &ldquo;Tidak ada satu subuh pun yang dialami hamba-hamba Allah kecuali turun dua malaikat; salah satunya berdoa: Ya Allah, berilah ganti bagi orang yang berinfak.&rdquo;{" "}
              <span className="text-white/70">(HR. Bukhari &amp; Muslim)</span>
            </p>

            {/* Live Aggregate Counters */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <div>
                <p className="text-xs font-medium text-white/75">
                  Total Wakaf Terkumpul
                </p>
                <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#F9B715] sm:text-3xl">
                  {formatRupiah(stats.total_collected)}
                </p>
              </div>
              <div className="border-l border-white/15 pl-4">
                <p className="text-xs font-medium text-white/75">
                  Wakif Terverifikasi
                </p>
                <p className="tabular-nums mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  {stats.total_donations.toLocaleString("id-ID")}
                </p>
              </div>
            </div>

            {/* Secondary Hero Actions */}
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/pengingat-subuh"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <BellRing className="h-4 w-4 text-[#F9B715]" aria-hidden="true" />
                Aktifkan Pengingat Subuh (04:30 WIB)
              </Link>
              <Link
                href="/laporan"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10"
              >
                <FileText className="h-4 w-4 text-[#F9B715]" aria-hidden="true" />
                Laporan Tahunan 2025
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DonationForm
              programs={programs}
              defaultProgramSlug={params.program}
              defaultAmount={defaultAmount}
              referredVolunteer={referredVolunteer}
            />
          </div>
        </div>
      </section>

      {/* 2. BWI INSTITUTIONAL TRUST STRIP */}
      <section className="border-b border-[var(--border-subtle)] bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--brand-subuh)]">
                Amanah &amp; Berizin BWI
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Dikelola Nazhir Wakaf resmi Yayasan BIMAN yang terdaftar di Badan Wakaf Indonesia.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-dawn-soft)] text-[var(--brand-dawn)]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--brand-subuh)]">
                Mudah Mulai Rp10.000
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Tunaikan wakaf uang kapan saja via QRIS, E-Wallet, atau Virtual Account dengan bukti wakaf otomatis.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--brand-subuh)]">
                Transparan &amp; Terukur
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Progres penghimpunan per program real-time dan{" "}
                <Link
                  href="/laporan"
                  className="font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  Laporan Akhir Tahun 2025 (PDF)
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        {/* 3. FILTERABLE PROGRAM WAKAF UNGGULAN */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Penghimpunan &amp; Dampak
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[var(--brand-subuh)] sm:text-3xl">
                Program Wakaf Pilihan
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Salurkan wakaf sosial maupun wakaf produktif sesuai bidang kemaslahatan pilihan Anda.
              </p>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-primary)] hover:underline"
            >
              Semua Program
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ProgramCatalog programs={programs} showFilter />
        </section>

        {/* 4. PENGINGAT WAKAF SUBUH SPOTLIGHT BANNER */}
        <section className="dawn-banner flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#F3D7B3] p-7 md:flex-row md:items-center md:p-9">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-dawn)]/15 px-3 py-1 text-xs font-bold text-[#B45309]">
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              Pengingat Rutin • 04:30 WIB
            </span>
            <h2 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
              Jadikan Wakaf Subuh Kebiasaan Pagi yang Penuh Berkah
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Atur pengingat lembut harian, Jumat Subuh, atau bulanan via WhatsApp atau Email. Setiap pengingat disertai tautan wakaf cepat 1-klik agar Anda tidak pernah melewatkan doa malaikat di waktu fajar.
            </p>
          </div>
          <Link
            href="/pengingat-subuh"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-subuh)] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#114249]"
          >
            Aktifkan Pengingat Subuh
          </Link>
        </section>

        {/* 5. WAKAF TERKINI & DOA WAKIF (STRICTLY ZERO PII) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Aliran Kebaikan
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[var(--brand-subuh)] sm:text-3xl">
                Wakaf Terkini &amp; Doa Wakif
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <HeartHandshake className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              Privasi kontak wakif dilindungi penuh
            </span>
          </div>

          {recentDonations.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-bold text-[var(--brand-subuh)]">
                Jadilah wakif pertama yang mengawali kebaikan hari ini.
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Setiap transaksi wakaf yang terverifikasi Midtrans akan tampil otomatis di sini secara amanah.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentDonations.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[var(--brand-subuh)]">
                        {item.display_name}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">
                        {item.program_title}
                      </p>
                    </div>
                    <p className="tabular-nums rounded-lg bg-[var(--brand-primary-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-primary)]">
                      {formatRupiah(item.amount)}
                    </p>
                  </div>

                  {item.donor_prayer ? (
                    <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-xs italic leading-relaxed text-[var(--text-muted)]">
                      &ldquo;{item.donor_prayer}&rdquo;
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 6. KABAR WAKAF TERKINI */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Laporan Penyaluran
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[var(--brand-subuh)] sm:text-3xl">
                Kabar Wakaf Terkini
              </h2>
            </div>
            <Link
              href="/kabar"
              className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-primary)] hover:underline"
            >
              Semua Kabar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm transition hover:border-[var(--brand-primary)]/40"
              >
                <div>
                  {article.cover_image_url ? (
                    <Link href={`/kabar/${article.slug}`} className="block overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.cover_image_url}
                        alt={article.title}
                        className="h-44 w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </Link>
                  ) : null}
                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-md bg-[var(--brand-primary-soft)] px-2 py-0.5 font-semibold text-[var(--brand-primary)]">
                        {article.category}
                      </span>
                      {article.published_at ? (
                        <span className="text-[var(--text-muted)]">
                          {formatDateId(article.published_at)}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--brand-subuh)]">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-5">
                  <Link
                    href={`/kabar/${article.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-primary)] hover:underline"
                  >
                    Baca Selengkapnya
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
