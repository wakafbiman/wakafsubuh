import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles } from "@/lib/data";
import { formatDateId } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kabar Wakaf Terkini",
  description:
    "Berita penyaluran, dampak program, dan perkembangan pengelolaan dana wakaf Nazhir Wakaf BIMAN Foundation.",
};

export default async function KabarListPage() {
  const articles = await getPublishedArticles(24);

  return (
    <div>
      <section className="dawn-hero text-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F9B715]">
            Transparansi Penyaluran
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Kabar Wakaf Terkini
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
            Dokumentasi penyaluran manfaat wakaf sosial dan perkembangan aset wakaf produktif bersama para mitra.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        {articles.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-10 text-center shadow-sm">
            <p className="text-base font-bold text-[var(--brand-subuh)]">
              Belum ada Kabar Wakaf yang dipublikasikan.
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Dokumentasi penyaluran wakaf terbaru akan tampil otomatis setelah dipublikasikan oleh tim Nazhir.
            </p>
          </div>
        ) : (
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
                      className="h-48 w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </Link>
                ) : null}
                <div className="p-6 pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-md bg-[var(--brand-primary-soft)] px-2.5 py-0.5 font-bold text-[var(--brand-primary)]">
                      {article.category}
                    </span>
                    {article.published_at ? (
                      <span className="text-[var(--text-muted)]">
                        {formatDateId(article.published_at)}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 text-lg font-extrabold leading-snug text-[var(--brand-subuh)]">
                    {article.title}
                  </h2>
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
        )}
      </div>
    </div>
  );
}
