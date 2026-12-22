"use client";

import { Pencil, Plus, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";
import type { Program, ProgramCategory } from "@/lib/types";

interface ProgramManagerProps {
  initialPrograms: Program[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export function ProgramManager({ initialPrograms }: ProgramManagerProps) {
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<ProgramCategory>("sosial");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("100000000");
  const [metricLabel, setMetricLabel] = useState("");
  const [metricValue, setMetricValue] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("sosial");
    setSummary("");
    setDescription("");
    setTargetAmount("100000000");
    setMetricLabel("");
    setMetricValue("");
    setIsFeatured(true);
    setIsActive(true);
    setFeedback(null);
    setShowForm(true);
  }

  function openEdit(program: Program) {
    setEditingId(program.id);
    setTitle(program.title);
    setSlug(program.slug);
    setCategory(program.category);
    setSummary(program.summary);
    setDescription(program.description);
    setTargetAmount(String(program.target_amount));
    setMetricLabel(program.impact_metrics[0]?.label ?? "");
    setMetricValue(program.impact_metrics[0]?.value ?? "");
    setIsFeatured(program.is_featured);
    setIsActive(program.is_active);
    setFeedback(null);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const impact_metrics =
      metricLabel.trim() && metricValue.trim()
        ? [{ label: metricLabel.trim(), value: metricValue.trim() }]
        : [];

    try {
      const res = await fetch("/api/admin/programs", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          title,
          slug: slug || slugify(title),
          category,
          summary,
          description,
          target_amount: Number(targetAmount),
          impact_metrics,
          is_featured: isFeatured,
          is_active: isActive,
        }),
      });

      const data = (await res.json()) as { program?: Program; error?: string };
      if (!res.ok || !data.program) {
        setFeedback({ type: "err", text: data.error || "Gagal menyimpan program." });
        return;
      }

      if (editingId) {
        setPrograms((prev) =>
          prev.map((p) => (p.id === editingId ? data.program! : p)),
        );
      } else {
        setPrograms((prev) => [data.program!, ...prev]);
      }

      setFeedback({ type: "ok", text: "Program wakaf berhasil disimpan." });
      setShowForm(false);
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Gangguan koneksi saat menyimpan program." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-muted)]">
          Total terkumpul dihitung otomatis oleh trigger PostgreSQL dari transaksi Midtrans berstatus <code>settlement</code>.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-primary-dark)]"
        >
          <Plus className="h-4 w-4" /> Tambah Program Wakaf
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
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[var(--brand-primary)]/30 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--brand-subuh)]">
              {editingId ? "Edit Program Wakaf" : "Buat Program Wakaf Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="prog-title" className="block text-xs font-semibold">
                Nama Program
              </label>
              <input
                id="prog-title"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
                placeholder="Misal: Wakaf Sumur Bor Garut"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prog-slug" className="block text-xs font-semibold">
                Slug URL
              </label>
              <input
                id="prog-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="wakaf-sumur-bor-garut"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="prog-cat" className="block text-xs font-semibold">
                Kategori
              </label>
              <select
                id="prog-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProgramCategory)}
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
              >
                <option value="sosial">Wakaf Sosial</option>
                <option value="produktif">Wakaf Produktif</option>
              </select>
            </div>

            <div>
              <label htmlFor="prog-target" className="block text-xs font-semibold">
                Target Penghimpunan (Rp)
              </label>
              <input
                id="prog-target"
                type="number"
                min={0}
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="tabular-nums mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-end gap-4 pb-2 text-xs font-semibold">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Aktif
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Unggulan
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="prog-summary" className="block text-xs font-semibold">
              Ringkasan Singkat (tampil di kartu program)
            </label>
            <textarea
              id="prog-summary"
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prog-desc" className="block text-xs font-semibold">
              Deskripsi Lengkap
            </label>
            <textarea
              id="prog-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="prog-mlabel" className="block text-xs font-semibold">
                Label Metrik Dampak (Opsional)
              </label>
              <input
                id="prog-mlabel"
                type="text"
                value={metricLabel}
                onChange={(e) => setMetricLabel(e.target.value)}
                placeholder="Misal: Titik Sumur Bor"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prog-mval" className="block text-xs font-semibold">
                Nilai Metrik Dampak
              </label>
              <input
                id="prog-mval"
                type="text"
                value={metricValue}
                onChange={(e) => setMetricValue(e.target.value)}
                placeholder="Misal: 4 Lokasi"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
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
              disabled={saving}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-5 text-xs font-bold text-white disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Program"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Program Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {programs.map((program) => {
          const pct = calculateProgressPercent(
            program.collected_amount,
            program.target_amount,
          );
          return (
            <div
              key={program.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase text-[var(--brand-primary)]">
                      Wakaf {program.category}
                    </span>
                    <h3 className="text-lg font-extrabold text-[var(--brand-subuh)]">
                      {program.title}
                    </h3>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      /program/{program.slug}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(program)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-bold hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {program.summary}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="tabular-nums flex justify-between text-xs">
                  <span className="font-bold text-[var(--brand-primary)]">
                    {formatRupiah(program.collected_amount)}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    Target {formatRupiah(program.target_amount)} ({pct}%)
                  </span>
                </div>
                <div className="flex gap-2 text-xs">
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      program.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {program.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                  {program.is_featured ? (
                    <span className="rounded bg-[var(--brand-dawn-soft)] px-2 py-0.5 font-semibold text-[#B45309]">
                      Unggulan
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
