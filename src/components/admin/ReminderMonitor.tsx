"use client";

import { BellOff, BellRing } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDateTimeWib, formatRupiah } from "@/lib/format";

export interface AdminReminderRow {
  id: string;
  donor_name: string;
  email: string | null;
  phone: string | null;
  suggested_amount: number;
  frequency: string;
  channel: string;
  preferred_time_wib: string;
  is_active: boolean;
  last_sent_at: string | null;
  created_at: string;
  program_title: string;
}

interface ReminderMonitorProps {
  initialReminders: AdminReminderRow[];
}

export function ReminderMonitor({ initialReminders }: ReminderMonitorProps) {
  const router = useRouter();
  const [reminders, setReminders] = useState<AdminReminderRow[]>(initialReminders);
  const [onlyActive, setOnlyActive] = useState(false);

  const visible = onlyActive ? reminders.filter((r) => r.is_active) : reminders;
  const activeCount = reminders.filter((r) => r.is_active).length;
  const whatsappCount = reminders.filter(
    (r) => r.is_active && (r.channel === "whatsapp" || r.channel === "both"),
  ).length;
  const emailCount = reminders.filter(
    (r) => r.is_active && (r.channel === "email" || r.channel === "both"),
  ).length;

  async function toggleActive(item: AdminReminderRow) {
    const res = await fetch("/api/admin/reminders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, is_active: !item.is_active }),
    });
    if (res.ok) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === item.id ? { ...r, is_active: !r.is_active } : r,
        ),
      );
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <p className="text-xs text-[var(--text-muted)]">Subscriber Aktif</p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[var(--brand-primary)]">
            {activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <p className="text-xs text-[var(--text-muted)]">Kanal WhatsApp Aktif</p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[var(--brand-subuh)]">
            {whatsappCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <p className="text-xs text-[var(--text-muted)]">Kanal Email Aktif</p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[var(--brand-dawn)]">
            {emailCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--text-muted)]">
          Cron otomatis dijadwalkan pukul <strong>04:30 WIB</strong> setiap hari via <code>vercel.json</code> (<code>/api/cron/wakaf-subuh</code>).
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
          />
          Tampilkan hanya yang aktif
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-xs uppercase text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Nama &amp; Kanal</th>
              <th className="px-4 py-3">Program &amp; Nominal</th>
              <th className="px-4 py-3">Jadwal</th>
              <th className="px-4 py-3">Terakhir Dikirim</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-[var(--text-muted)]"
                >
                  Belum ada pelanggan Pengingat Wakaf Subuh.
                </td>
              </tr>
            ) : (
              visible.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-semibold">{item.donor_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.channel.toUpperCase()} • {item.phone || item.email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-medium">{item.program_title}</p>
                    <p className="tabular-nums text-xs font-bold text-[var(--brand-primary)]">
                      {formatRupiah(item.suggested_amount)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs">
                    <span className="font-semibold uppercase">{item.frequency}</span>
                    <div className="text-[var(--text-muted)]">
                      {item.preferred_time_wib.slice(0, 5)} WIB
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs text-[var(--text-muted)]">
                    {item.last_sent_at
                      ? formatDateTimeWib(item.last_sent_at)
                      : "Belum pernah dikirim"}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top">
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                        item.is_active
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item.is_active ? (
                        <>
                          <BellRing className="h-3.5 w-3.5" /> Aktif
                        </>
                      ) : (
                        <>
                          <BellOff className="h-3.5 w-3.5" /> Nonaktif
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
