import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDateId } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

async function fetchArticle(slug: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function KabarDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      {article.published_at ? (
        <p className="text-xs text-[var(--text-muted)]">
          {formatDateId(article.published_at)}
        </p>
      ) : null}
      <h1 className="text-3xl font-extrabold">{article.title}</h1>
      <div className="whitespace-pre-line text-base leading-relaxed text-[var(--text-primary)]">
        {article.content_md}
      </div>
    </article>
  );
}
