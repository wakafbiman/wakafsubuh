"use client";

import { Download, FileUp, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AnnualReport } from "@/lib/types";

interface AdminReportRow extends AnnualReport {
  is_published: boolean;
}

interface ReportManagerProps {
  initialReports: AdminReportRow[];
}

export function ReportManager({ initialReports }: ReportManagerProps) {
  const router = useRouter();
  const [reports, setReports] = useState<AdminReportRow[]>(initialReports);
  const [showForm, setShowForm] = useState(false);

  const [reportYear, setReportYear] = useState(String(new Date().getFullYear()));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("report_year", reportYear);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("is_published", "true");
      if (pdfFile) {
        formData.append("file", pdfFile);
      } else {
        formData.append("pdf_url", pdfUrl);
      }

      const res = await fetch("/api/admin/reports", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { report?: AdminReportRow; error?: string };
      if (!res.ok || !data.report) {
        setFeedback({ type: "err", text: data.error || "Gagal mengunggah laporan." });
        return;
      }

      setReports((prev) => [data.report!, ...prev]);
      setShowForm(false);
      setTitle("");
      setDescription("");
      setPdfUrl("");
      setPdfFile(null);
      setFeedback({ type: "ok", text: "Laporan PDF berhasil dipublikasikan." });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Gangguan jaringan saat mengunggah laporan." });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(report: AdminReportRow) {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: report.id, is_published: !report.is_published }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id ? { ...r, is_published: !r.is_published } : r,
        ),
      );
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus laporan tahunan ini?")) return;
    const res = await fetch(`/api/admin/reports?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-muted)]">
          Unggah file PDF langsung ke bucket <code>reports</code> Supabase Storage atau tempelkan URL PDF.
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setShowForm(true);
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-primary-dark)]"
        >
          <Plus className="h-4 w-4" /> Tambah Laporan PDF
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
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[var(--brand-primary)]/30 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--brand-subuh)]">
              Unggah Laporan Transparansi (PDF)
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="rep-year" className="block text-xs font-semibold">
                Tahun Laporan
              </label>
              <input
                id="rep-year"
                type="number"
                required
                min={2015}
                max={2100}
                value={reportYear}
                onChange={(e) => setReportYear(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rep-title" className="block text-xs font-semibold">
                Judul Laporan
              </label>
              <input
                id="rep-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Laporan Akhir Tahun Nazhir Wakaf BIMAN Foundation 2026"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rep-desc" className="block text-xs font-semibold">
              Deskripsi Singkat
            </label>
            <textarea
              id="rep-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="rep-file" className="block text-xs font-semibold">
                Upload File PDF (Maks. 25 MB)
              </label>
              <input
                id="rep-file"
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="rep-url" className="block text-xs font-semibold">
                Atau URL PDF Eksternal
              </label>
              <input
                id="rep-url"
                type="url"
                disabled={Boolean(pdfFile)}
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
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
              disabled={saving || (!pdfFile && !pdfUrl)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-5 text-xs font-bold text-white disabled:opacity-60"
            >
              <FileUp className="h-4 w-4" />
              {saving ? "Mengunggah..." : "Publikasikan Laporan"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((report) => (
          <div
            key={report.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[var(--brand-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-primary)]">
                  Tahun {report.report_year}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    report.is_published
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {report.is_published ? "Publik" : "Disembunyikan"}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-extrabold text-[var(--brand-subuh)]">
                {report.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {report.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <a
                href={report.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-primary)] hover:underline"
              >
                <Download className="h-3.5 w-3.5" /> Buka PDF
              </a>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(report)}
                  className="cursor-pointer rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-bold hover:bg-slate-50"
                >
                  {report.is_published ? "Sembunyikan" : "Tayangkan"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(report.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
