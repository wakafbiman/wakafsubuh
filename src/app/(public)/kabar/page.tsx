import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles } from "@/lib/data";
import { formatDateId } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kabar Wakaf Terkini",
  description:
    "Berita penyaluran, dampak program, dan perkembangan pengelolaan dana wakaf BIMAN Foundation.",
};

export default async function KabarListPage() {
  const articles = await getPublishedArticles(24);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold">Kabar Wakaf Terkini</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Update penyaluran dan dampak nyata dari amanah wakaf Anda.
        </p>
      </div>

      {articles.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white p-6 text-sm text-[var(--text-muted)]">
          Belum ada artikel yang dipublikasikan di database baru. Konten lama dari WordPress akan dimigrasikan pada tahap migrasi.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5"
            >
              {article.published_at ? (
                <p className="text-xs text-[var(--text-muted)]">
                  {formatDateId(article.published_at)}
                </p>
              ) : null}
              <h2 className="mt-1 text-lg font-bold">{article.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                {article.excerpt}
              </p>
              <Link
                href={`/kabar/${article.slug}`}
                className="mt-4 inline-block text-sm font-semibold text-[var(--brand-primary)]"
              >
                Baca selengkapnya →
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
