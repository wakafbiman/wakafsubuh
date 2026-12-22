import { ArticleManager } from "@/components/admin/ArticleManager";
import { getPublishedArticles } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Article } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminKabarPage() {
  const supabase = createSupabaseAdminClient();
  let articles: Article[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });
    articles = (data as Article[]) ?? [];
  }

  if (articles.length === 0) {
    articles = await getPublishedArticles(20);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Editorial Kabar Wakaf Terkini
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Tulis, pratinjau kartu WhatsApp, dan publikasikan laporan penyaluran wakaf.
        </p>
      </div>

      <ArticleManager initialArticles={articles} />
    </div>
  );
}
