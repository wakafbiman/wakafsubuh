import {
  ReminderMonitor,
  type AdminReminderRow,
} from "@/components/admin/ReminderMonitor";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPengingatPage() {
  const supabase = createSupabaseAdminClient();
  let reminders: AdminReminderRow[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("wakaf_reminders")
      .select(
        "id, donor_name, email, phone, suggested_amount, frequency, channel, preferred_time_wib, is_active, last_sent_at, created_at, programs(title)",
      )
      .order("created_at", { ascending: false })
      .limit(500);

    reminders = (data ?? []).map((row) => {
      const prog = Array.isArray(row.programs) ? row.programs[0] : row.programs;
      return {
        id: row.id,
        donor_name: row.donor_name,
        email: row.email,
        phone: row.phone,
        suggested_amount: Number(row.suggested_amount),
        frequency: row.frequency,
        channel: row.channel,
        preferred_time_wib: row.preferred_time_wib,
        is_active: Boolean(row.is_active),
        last_sent_at: row.last_sent_at,
        created_at: row.created_at,
        program_title:
          (prog as { title?: string } | null)?.title ?? "Wakaf Subuh",
      };
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Monitoring Pengingat Wakaf Subuh
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Pantau pelanggan aktif pengingat Subuh via WhatsApp &amp; Email serta status pengiriman harian (04:30 WIB).
        </p>
      </div>

      <ReminderMonitor initialReminders={reminders} />
    </div>
  );
}
