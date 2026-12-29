"use client";

import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { calculateProgressPercent, formatRupiah } from "@/lib/format";
import {
  buildVolunteerCode,
  extractMemberSequence,
  parseTeamName,
} from "@/lib/referral";

export interface AdminVolunteerRow {
  id: string;
  code: string;
  full_name: string;
  team_name: string;
  phone: string | null;
  email: string | null;
  target_amount: number;
  is_active: boolean;
  notes: string | null;
  settled_count: number;
  settled_amount: number;
  pending_count: number;
}

interface VolunteerManagerProps {
  initialVolunteers: AdminVolunteerRow[];
  siteUrl: string;
  canDelete: boolean;
  initialFrom: string;
  initialTo: string;
}

interface ParsedCsvRow {
  team_name: string;
  full_name: string;
  phone: string;
  email: string;
  target_amount: number;
  code: string;
}

function parseSpreadsheetText(raw: string): ParsedCsvRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstLine = lines[0];
  const delimiter = firstLine.includes("\t")
    ? "\t"
    : firstLine.includes(";")
      ? ";"
      : ",";

  const splitLine = (line: string) =>
    line
      .split(delimiter)
      .map((cell) => cell.trim().replace(/^"|"$/g, ""));

  const headerCells = splitLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader =
    headerCells.some((h) =>
      ["team", "tim", "team_name", "nama", "full_name", "name"].includes(h),
    );

  const dataLines = hasHeader ? lines.slice(1) : lines;

  // Map column indices flexibly
  const findIdx = (keys: string[], fallback: number) => {
    if (!hasHeader) return fallback;
    const idx = headerCells.findIndex((h) => keys.includes(h));
    return idx;
  };

  const teamIdx = findIdx(["team_name", "team", "tim", "kode_tim"], 0);
  const nameIdx = findIdx(["full_name", "nama", "name", "nama_relawan"], 1);
  const phoneIdx = findIdx(["phone", "telepon", "hp", "whatsapp", "wa"], 2);
  const emailIdx = findIdx(["email"], 3);
  const targetIdx = findIdx(["target_amount", "target"], 4);
  const codeIdx = findIdx(["code", "kode", "kode_relawan", "referral_code"], 5);

  const rows: ParsedCsvRow[] = [];
  for (const line of dataLines) {
    const cells = splitLine(line);
    const team_name = teamIdx >= 0 ? (cells[teamIdx] ?? "") : "";
    const full_name = nameIdx >= 0 ? (cells[nameIdx] ?? "") : "";
    if (!team_name || !full_name) continue;
    const rawTarget =
      targetIdx >= 0 ? (cells[targetIdx] ?? "").replace(/[^0-9]/g, "") : "0";
    rows.push({
      team_name: team_name.toUpperCase().replace(/\s+/g, ""),
      full_name,
      phone: phoneIdx >= 0 ? (cells[phoneIdx] ?? "") : "",
      email: emailIdx >= 0 ? (cells[emailIdx] ?? "") : "",
      target_amount: rawTarget ? Number(rawTarget) : 0,
      code: codeIdx >= 0 ? (cells[codeIdx] ?? "").toUpperCase() : "",
    });
  }
  return rows;
}

export function VolunteerManager({
  initialVolunteers,
  siteUrl,
  canDelete,
  initialFrom,
  initialTo,
}: VolunteerManagerProps) {
  const router = useRouter();
  const [volunteers, setVolunteers] =
    useState<AdminVolunteerRow[]>(initialVolunteers);
  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"amount" | "code">("amount");
  const [dateFrom, setDateFrom] = useState(initialFrom);
  const [dateTo, setDateTo] = useState(initialTo);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Single add/edit form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [teamName, setTeamName] = useState("C101");
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [targetAmount, setTargetAmount] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Bulk CSV import modal/panel
  const [showBulk, setShowBulk] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [importing, setImporting] = useState(false);

  const parsedBulkRows = useMemo(
    () => parseSpreadsheetText(csvText),
    [csvText],
  );

  // Compute next suggested code for the typed teamName
  const suggestedCode = useMemo(() => {
    const parsed = parseTeamName(teamName);
    if (!parsed) return null;
    let maxSeq = 0;
    for (const v of volunteers) {
      if (v.team_name.toUpperCase() === parsed.normalizedTeam) {
        const seq = extractMemberSequence(v.code, parsed.normalizedTeam);
        if (seq !== null && seq > maxSeq) maxSeq = seq;
      }
    }
    return buildVolunteerCode(parsed.normalizedTeam, maxSeq + 1);
  }, [teamName, volunteers]);

  const teamsSummary = useMemo(() => {
    const map = new Map<
      string,
      { team: string; count: number; settledAmount: number; settledCount: number }
    >();
    for (const v of volunteers) {
      const cur = map.get(v.team_name) ?? {
        team: v.team_name,
        count: 0,
        settledAmount: 0,
        settledCount: 0,
      };
      cur.count += 1;
      cur.settledAmount += v.settled_amount;
      cur.settledCount += v.settled_count;
      map.set(v.team_name, cur);
    }
    return Array.from(map.values()).sort(
      (a, b) => b.settledAmount - a.settledAmount || a.team.localeCompare(b.team),
    );
  }, [volunteers]);

  const filteredVolunteers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = volunteers.filter((v) => {
      if (teamFilter !== "all" && v.team_name !== teamFilter) return false;
      if (
        q &&
        !v.full_name.toLowerCase().includes(q) &&
        !v.code.toLowerCase().includes(q) &&
        !v.team_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "amount") {
        return (
          b.settled_amount - a.settled_amount ||
          b.settled_count - a.settled_count ||
          a.code.localeCompare(b.code)
        );
      }
      return a.code.localeCompare(b.code);
    });
  }, [volunteers, teamFilter, search, sortBy]);

  const totals = useMemo(() => {
    let activeCount = 0;
    let settledAmount = 0;
    let settledCount = 0;
    for (const v of filteredVolunteers) {
      if (v.is_active) activeCount += 1;
      settledAmount += v.settled_amount;
      settledCount += v.settled_count;
    }
    return { activeCount, settledAmount, settledCount };
  }, [filteredVolunteers]);

  function openCreate() {
    setEditingId(null);
    setFullName("");
    setTeamName(teamFilter !== "all" ? teamFilter : "C101");
    setCode("");
    setPhone("");
    setEmail("");
    setTargetAmount("0");
    setIsActive(true);
    setNotes("");
    setFeedback(null);
    setShowBulk(false);
    setShowForm(true);
  }

  function openEdit(v: AdminVolunteerRow) {
    setEditingId(v.id);
    setFullName(v.full_name);
    setTeamName(v.team_name);
    setCode(v.code);
    setPhone(v.phone ?? "");
    setEmail(v.email ?? "");
    setTargetAmount(String(v.target_amount));
    setIsActive(v.is_active);
    setNotes(v.notes ?? "");
    setFeedback(null);
    setShowBulk(false);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/volunteers", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          code: code.trim() || undefined,
          full_name: fullName,
          team_name: teamName,
          phone: phone.trim() || null,
          email: email.trim() || null,
          target_amount: Number(targetAmount) || 0,
          is_active: isActive,
          notes: notes.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        volunteer?: Omit<
          AdminVolunteerRow,
          "settled_count" | "settled_amount" | "pending_count"
        >;
        error?: string;
      };
      if (!res.ok || !data.volunteer) {
        setFeedback({
          type: "err",
          text: data.error || "Gagal menyimpan data relawan.",
        });
        return;
      }

      if (editingId) {
        setVolunteers((prev) =>
          prev.map((v) =>
            v.id === editingId
              ? {
                  ...v,
                  ...data.volunteer!,
                  target_amount: Number(data.volunteer!.target_amount ?? 0),
                }
              : v,
          ),
        );
      } else {
        setVolunteers((prev) => [
          {
            ...data.volunteer!,
            target_amount: Number(data.volunteer!.target_amount ?? 0),
            settled_count: 0,
            settled_amount: 0,
            pending_count: 0,
          },
          ...prev,
        ]);
      }

      setFeedback({
        type: "ok",
        text: `Relawan ${data.volunteer.full_name} (${data.volunteer.code}) berhasil disimpan.`,
      });
      setShowForm(false);
      router.refresh();
    } catch {
      setFeedback({
        type: "err",
        text: "Gangguan koneksi saat menyimpan data relawan.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkImport() {
    if (parsedBulkRows.length === 0) {
      setFeedback({
        type: "err",
        text: "Tidak ada baris valid ditemukan. Pastikan minimal kolom team_name dan full_name terisi.",
      });
      return;
    }

    setImporting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "bulk",
          rows: parsedBulkRows,
        }),
      });
      const data = (await res.json()) as {
        count?: number;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "Gagal mengimpor CSV relawan.",
        });
        return;
      }

      setFeedback({
        type: "ok",
        text: `Berhasil mengimpor ${data.count ?? parsedBulkRows.length} relawan beserta kode referral otomatisnya!`,
      });
      setCsvText("");
      setShowBulk(false);
      router.refresh();
      window.location.reload();
    } catch {
      setFeedback({
        type: "err",
        text: "Gangguan koneksi saat impor massal.",
      });
    } finally {
      setImporting(false);
    }
  }

  function handleCsvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result ?? ""));
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function downloadTemplateCsv() {
    const sample = [
      "team_name,full_name,phone,email,target_amount,code",
      "C101,Ahmad Fauzi,081234567890,ahmad@email.com,5000000,",
      "C101,Siti Rahma,081298765432,,5000000,",
      "B204,Budi Santoso,081311223344,,3000000,",
    ].join("\r\n");
    const blob = new Blob([`\uFEFF${sample}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-relawan-wakafsubuh.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyLink(volCode: string) {
    const url = `${siteUrl}/r/${encodeURIComponent(volCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(volCode);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      window.prompt("Salin link referral:", url);
    }
  }

  async function handleDelete(v: AdminVolunteerRow) {
    if (
      !window.confirm(
        `Hapus relawan ${v.full_name} (${v.code})? Riwayat transaksi donasi yang sudah tercatat tetap aman.`,
      )
    ) {
      return;
    }
    const res = await fetch(
      `/api/admin/volunteers?id=${encodeURIComponent(v.id)}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setVolunteers((prev) => prev.filter((item) => item.id !== v.id));
      router.refresh();
    } else {
      const data = (await res.json()) as { error?: string };
      setFeedback({ type: "err", text: data.error || "Gagal menghapus relawan." });
    }
  }

  function applyDateFilter() {
    const params = new URLSearchParams();
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    const qs = params.toString();
    router.push(qs ? `/admin/relawan?${qs}` : "/admin/relawan");
  }

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (teamFilter !== "all") params.set("team", teamFilter);
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    const qs = params.toString();
    return `/api/admin/volunteers/export${qs ? `?${qs}` : ""}`;
  }, [teamFilter, dateFrom, dateTo]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Relawan Aktif (Terfilter)
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-extrabold text-[var(--brand-subuh)]">
            {totals.activeCount.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Total {volunteers.length.toLocaleString("id-ID")} relawan terdaftar
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Jumlah Tim
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-extrabold text-[var(--brand-subuh)]">
            {teamsSummary.length.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Grup kode tim (C101, dll.)
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Total Wakaf via Relawan (Lunas)
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-extrabold text-[var(--brand-primary)]">
            {formatRupiah(totals.settledAmount)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Terverifikasi Midtrans settlement
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Jumlah Wakif Lunas via Relawan
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-extrabold text-[var(--brand-dawn)]">
            {totals.settledCount.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Transaksi sukses tervalidasi
          </p>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Plus className="h-4 w-4" /> Tambah Relawan
          </button>
          <button
            type="button"
            onClick={() => {
              setShowForm(false);
              setShowBulk((p) => !p);
              setFeedback(null);
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--brand-primary)]/40 bg-[var(--brand-primary-soft)] px-4 py-2 text-xs font-bold text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/15"
          >
            <FileSpreadsheet className="h-4 w-4" /> Impor CSV (200+ Relawan)
          </button>
        </div>

        <a
          href={exportUrl}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-xs font-bold text-[var(--brand-subuh)] hover:bg-slate-50"
        >
          <Download className="h-4 w-4" /> Ekspor CSV Capaian &amp; Semua Link
        </a>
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

      {/* Bulk CSV Import Panel */}
      {showBulk ? (
        <div className="space-y-4 rounded-2xl border border-[var(--brand-primary)]/30 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[var(--brand-subuh)]">
                Impor Massal Relawan (CSV / Copy-Paste Excel)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Kolom wajib: <code>team_name</code> (mis. <code>C101</code>) dan{" "}
                <code>full_name</code>. Kosongkan kolom <code>code</code> untuk membuat kode otomatis{" "}
                <code>WSC001-101</code>, <code>WSC002-101</code>, dst. per tim!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBulk(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadTemplateCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-bold hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Unduh Template CSV
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-subuh)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90">
              <Upload className="h-3.5 w-3.5" /> Pilih File .CSV
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleCsvFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={
              "team_name,full_name,phone,email,target_amount,code\nC101,Ahmad Fauzi,081234567890,,5000000,\nC101,Siti Rahma,081298765432,,5000000,"
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] p-3 font-mono text-xs"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-[var(--brand-primary)]">
              Terdeteksi {parsedBulkRows.length} baris relawan siap impor.
            </p>
            <button
              type="button"
              disabled={importing || parsedBulkRows.length === 0}
              onClick={handleBulkImport}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-5 text-xs font-bold text-white disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {importing
                ? "Mengimpor..."
                : `Impor ${parsedBulkRows.length} Relawan Sekarang`}
            </button>
          </div>
        </div>
      ) : null}

      {/* Single Add/Edit Volunteer Form */}
      {showForm ? (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[var(--brand-primary)]/30 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[var(--brand-subuh)]">
              {editingId ? "Edit Data Relawan" : "Tambah Relawan Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold">Nama Lengkap Relawan</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ahmad Fauzi"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">
                Nama Tim (contoh: C101)
              </label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value.toUpperCase())}
                placeholder="C101"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">
                Kode Referral{" "}
                <span className="font-normal text-[var(--text-muted)]">
                  (kosongkan = otomatis)
                </span>
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={suggestedCode ?? "WSC001-101"}
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm uppercase"
              />
              {!editingId && !code && suggestedCode ? (
                <p className="mt-1 text-[11px] font-semibold text-[var(--brand-primary)]">
                  Kode otomatis berikutnya: <code>{suggestedCode}</code>
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold">No. WhatsApp (Opsional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Email (Opsional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="relawan@email.com"
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">
                Target Penghimpunan (Rp, Opsional)
              </label>
              <input
                type="number"
                min={0}
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-primary)]"
              />
              Relawan Aktif (link referral dapat digunakan)
            </label>

            <div className="flex gap-2">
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
                {saving ? "Menyimpan..." : "Simpan Relawan"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Team Summary Chips */}
      {teamsSummary.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[var(--brand-subuh)]">
            Ringkasan Capaian per Tim (klik untuk filter):
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTeamFilter("all")}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                teamFilter === "all"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-white text-[var(--brand-subuh)] hover:bg-slate-50"
              }`}
            >
              Semua Tim ({volunteers.length})
            </button>
            {teamsSummary.map((t) => (
              <button
                key={t.team}
                type="button"
                onClick={() => setTeamFilter(t.team)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  teamFilter === t.team
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                    : "border-[var(--border-subtle)] bg-white text-[var(--brand-subuh)] hover:bg-slate-50"
                }`}
              >
                <span className="font-mono font-extrabold">{t.team}</span>{" "}
                <span className="opacity-80">
                  ({t.count}) • {formatRupiah(t.settledAmount)}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Search, Sort & Date Range */}
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
        <div className="min-w-[200px] flex-1">
          <label className="block text-[11px] font-bold text-[var(--text-muted)]">
            Cari Nama / Kode / Tim
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="WSC001-101 atau nama relawan..."
              className="w-full rounded-xl border border-[var(--border-subtle)] py-2 pl-9 pr-3 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--text-muted)]">
            Urutkan
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "amount" | "code")}
            className="mt-1 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="amount">Capaian Tertinggi (Rp)</option>
            <option value="code">Kode Relawan (A–Z)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--text-muted)]">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="mt-1 rounded-xl border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--text-muted)]">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="mt-1 rounded-xl border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
          />
        </div>

        <button
          type="button"
          onClick={applyDateFilter}
          className="cursor-pointer rounded-xl bg-[var(--brand-subuh)] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
        >
          Terapkan Periode
        </button>
      </div>

      {/* Leaderboard Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Kode &amp; Tim</th>
              <th className="px-4 py-3">Nama Relawan</th>
              <th className="px-4 py-3">Link Referral</th>
              <th className="px-4 py-3 text-right">Capaian (Lunas)</th>
              <th className="px-4 py-3 text-center">Wakif</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filteredVolunteers.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-sm text-[var(--text-muted)]"
                >
                  Belum ada data relawan. Klik <strong>Impor CSV</strong> atau{" "}
                  <strong>Tambah Relawan</strong> untuk memulai.
                </td>
              </tr>
            ) : (
              filteredVolunteers.map((v, idx) => {
                const pct =
                  v.target_amount > 0
                    ? calculateProgressPercent(v.settled_amount, v.target_amount)
                    : null;
                return (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="tabular-nums px-4 py-3 font-bold text-[var(--text-muted)]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md bg-[var(--brand-primary-soft)] px-2 py-0.5 font-mono font-extrabold text-[var(--brand-primary)]">
                        {v.code}
                      </span>
                      <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)]">
                        {v.team_name}
                      </span>
                      {!v.is_active ? (
                        <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          Nonaktif
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[var(--brand-subuh)]">
                        {v.full_name}
                      </p>
                      {v.phone ? (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {v.phone}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(v.code)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand-subuh)] hover:bg-[var(--brand-primary-soft)]"
                      >
                        {copiedCode === v.code ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                            /r/{v.code}
                          </>
                        )}
                      </button>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right">
                      <p className="font-extrabold text-[var(--brand-primary)]">
                        {formatRupiah(v.settled_amount)}
                      </p>
                      {pct !== null ? (
                        <p className="text-[10px] text-[var(--text-muted)]">
                          {pct}% dari {formatRupiah(v.target_amount)}
                        </p>
                      ) : null}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-center">
                      <span className="font-bold text-[var(--brand-subuh)]">
                        {v.settled_count}
                      </span>
                      {v.pending_count > 0 ? (
                        <span className="ml-1 text-[10px] text-amber-700">
                          (+{v.pending_count} pending)
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-bold hover:bg-slate-50"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(v)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
