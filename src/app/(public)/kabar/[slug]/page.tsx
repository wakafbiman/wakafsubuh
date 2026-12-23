import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/data";
import { formatDateId } from "@/lib/format";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: article.title,
    description: article.excerpt,
    ...(article.cover_image_url
      ? {
          openGraph: {
            title: article.title,
            description: article.excerpt,
            images: [{ url: article.cover_image_url, alt: article.title }],
          },
          twitter: {
            card: "summary_large_image",
            title: article.title,
            description: article.excerpt,
            images: [article.cover_image_url],
          },
        }
      : {}),
  };
}

export default async function KabarDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <Link
        href="/kabar"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Kabar Wakaf
      </Link>

      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <div className="flex items-center gap-3 text-xs">
          <span className="rounded-md bg-[var(--brand-primary-soft)] px-2.5 py-1 font-bold text-[var(--brand-primary)]">
            {article.category}
          </span>
          {article.published_at ? (
            <span className="text-[var(--text-muted)]">
              {formatDateId(article.published_at)}
            </span>
          ) : null}
        </div>
        <h1 className="text-3xl font-extrabold leading-tight text-[var(--brand-subuh)]">
          {article.title}
        </h1>
      </div>

      {article.cover_image_url ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.cover_image_url}
            alt={article.title}
            className="max-h-[460px] w-full object-cover"
          />
        </div>
      ) : null}

      <div className="space-y-4 whitespace-pre-line text-base leading-relaxed text-[var(--text-primary)]">
        {article.content_md}
      </div>

      <div className="dawn-banner mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#F3D7B3] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-base font-extrabold text-[var(--brand-subuh)]">
            Ingin ambil bagian dalam aliran pahala jariyah ini?
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Tunaikan Wakaf Subuh mulai dari Rp10.000 sekarang.
          </p>
        </div>
        <Link
          href="/#form-wakaf"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-dawn)] px-5 py-2.5 text-sm font-bold text-white"
        >
          Wakaf Sekarang
        </Link>
      </div>
    </article>
  );
}
