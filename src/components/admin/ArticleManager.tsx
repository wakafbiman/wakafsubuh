"use client";

import { ImagePlus, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDateId } from "@/lib/format";
import type { Article } from "@/lib/types";

interface ArticleManagerProps {
  initialArticles: Article[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 120);
}

export function ArticleManager({ initialArticles }: ArticleManagerProps) {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Penyaluran");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [excerpt, setExcerpt] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Penyaluran");
    setStatus("published");
    setExcerpt("");
    setContentMd("");
    setCoverImageUrl("");
    setFeedback(null);
    setShowForm(true);
  }

  function openEdit(article: Article) {
    setEditingId(article.id);
    setTitle(article.title);
    setSlug(article.slug);
    setCategory(article.category);
    setStatus(article.status);
    setExcerpt(article.excerpt);
    setContentMd(article.content_md);
    setCoverImageUrl(article.cover_image_url ?? "");
    setFeedback(null);
    setShowForm(true);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "kabar");

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback({
          type: "err",
          text: data.error || "Gagal mengunggah foto Kabar Wakaf.",
        });
        return;
      }
      setCoverImageUrl(data.url);
      setFeedback({ type: "ok", text: "Foto berhasil diunggah." });
    } catch {
      setFeedback({
        type: "err",
        text: "Gangguan jaringan saat mengunggah foto.",
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/articles", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          title,
          slug: slug || slugify(title),
          category,
          status,
          excerpt,
          content_md: contentMd,
          cover_image_url: coverImageUrl.trim() || null,
        }),
      });
      const data = (await res.json()) as { article?: Article; error?: string };
      if (!res.ok || !data.article) {
        setFeedback({ type: "err", text: data.error || "Gagal menyimpan artikel." });
        return;
      }

      if (editingId) {
        setArticles((prev) =>
          prev.map((a) => (a.id === editingId ? data.article! : a)),
        );
      } else {
        setArticles((prev) => [data.article!, ...prev]);
      }

      setFeedback({ type: "ok", text: "Artikel Kabar Wakaf berhasil disimpan." });
      setShowForm(false);
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Gangguan koneksi saat menyimpan artikel." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus artikel ini secara permanen?")) return;
    const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    } else {
      const data = (await res.json()) as { error?: string };
      setFeedback({ type: "err", text: data.error || "Gagal menghapus artikel." });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-muted)]">
          Artikel berstatus <code>published</code> otomatis masuk ke Beranda, <code>/kabar</code>, dan <code>/sitemap.xml</code>.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-primary-dark)]"
        >
          <Plus className="h-4 w-4" /> Tulis Kabar Wakaf
        </button>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {showForm ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-[var(--brand-primary)]/30 bg-white p-6 shadow-sm lg:col-span-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--brand-subuh)]">
                {editingId ? "Edit Kabar Wakaf" : "Artikel Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label htmlFor="art-title" className="block text-xs font-semibold">
                Judul Artikel
              </label>
              <input
                id="art-title"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
                placeholder="Misal: Peresmian Sumur Bor Wakaf Air di Sukabumi"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="art-slug" className="block text-xs font-semibold">
                  Slug URL
                </label>
                <input
                  id="art-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label htmlFor="art-cat" className="block text-xs font-semibold">
                  Kategori
                </label>
                <input
                  id="art-cat"
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="art-status" className="block text-xs font-semibold">
                  Status Publikasi
                </label>
                <select
                  id="art-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
                >
                  <option value="published">Published (Tayang)</option>
                  <option value="draft">Draft (Disimpan)</option>
                </select>
              </div>
            </div>

            {/* Cover Photo Upload */}
            <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-subuh)]">
                  <ImagePlus className="h-4 w-4 text-[var(--brand-primary)]" />
                  Foto Utama Kabar Wakaf
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[var(--brand-primary-dark)]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingPhoto ? "Mengunggah..." : "Unggah Foto (JPG/PNG/WebP)"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="Atau tempel URL foto (https://...) — maksimal 5 MB untuk unggahan"
                className="min-h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs"
              />

              {coverImageUrl ? (
                <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImageUrl}
                    alt="Pratinjau foto artikel"
                    className="h-44 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImageUrl("")}
                    className="absolute right-2 top-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black/85"
                  >
                    <X className="h-3 w-3" /> Hapus Foto
                  </button>
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="art-excerpt" className="block text-xs font-semibold">
                Ringkasan (Meta Description &amp; Pratinjau WhatsApp)
              </label>
              <textarea
                id="art-excerpt"
                rows={2}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="art-content" className="block text-xs font-semibold">
                Isi Artikel
              </label>
              <textarea
                id="art-content"
                rows={7}
                required
                value={contentMd}
                onChange={(e) => setContentMd(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-10 cursor-pointer rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-5 text-xs font-bold text-white disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Menyimpan..." : "Simpan Artikel"}
              </button>
            </div>
          </form>

          {/* Live WhatsApp / Open Graph Preview */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
              Pratinjau Kartu Share WhatsApp
            </p>
            <div className="rounded-xl border border-[#D9FDD3] bg-[#E7FFDB] p-3 text-xs text-[#111B21]">
              <div className="overflow-hidden rounded-lg border-l-4 border-[var(--brand-primary)] bg-white/80">
                {coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverImageUrl}
                    alt="Pratinjau WhatsApp"
                    className="h-36 w-full object-cover"
                  />
                ) : null}
                <div className="p-3">
                  <p className="font-bold text-[var(--brand-subuh)]">
                    {title || "Judul Kabar Wakaf Anda"} | Wakaf Subuh
                  </p>
                  <p className="mt-1 line-clamp-3 text-[var(--text-muted)]">
                    {excerpt || "Ringkasan berita penyaluran wakaf akan tampil di sini saat dibagikan ke WhatsApp."}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-[var(--brand-primary)]">
                    wakafsubuh.com/kabar/{slug || "judul-artikel"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Articles List */}
      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
        {articles.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--text-muted)]">
            Belum ada artikel Kabar Wakaf.
          </p>
        ) : (
          articles.map((article) => (
            <div
              key={article.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                {article.cover_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={article.cover_image_url}
                    alt={article.title}
                    className="h-16 w-24 shrink-0 rounded-xl border border-[var(--border-subtle)] object-cover"
                  />
                ) : null}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold uppercase ${
                        article.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {article.status}
                    </span>
                    <span className="font-semibold text-[var(--brand-primary)]">
                      {article.category}
                    </span>
                    {article.published_at ? (
                      <span className="text-[var(--text-muted)]">
                        • {formatDateId(article.published_at)}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-base font-bold text-[var(--brand-subuh)]">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(article)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-bold hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(article.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
