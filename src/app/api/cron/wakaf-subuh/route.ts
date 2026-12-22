import { NextRequest, NextResponse } from "next/server";
import { sendWakafSubuhReminder } from "@/lib/notifications";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * GET /api/cron/wakaf-subuh
 * Scheduled job (recommended 04:30 WIB / 21:30 UTC daily) to dispatch due Wakaf Subuh reminders.
 * Protected via Bearer CRON_SECRET.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: reminders, error } = await supabaseAdmin
    .from("wakaf_reminders")
    .select(
      "id, donor_name, email, phone, suggested_amount, frequency, channel, unsubscribe_token, last_sent_at, programs(slug, title)",
    )
    .eq("is_active", true);

  if (error || !reminders) {
    return NextResponse.json(
      { error: "Failed to load active reminders" },
      { status: 500 },
    );
  }

  const now = new Date();
  let sentCount = 0;

  for (const item of reminders) {
    if (!isDueForDispatch(item.frequency, item.last_sent_at, now)) continue;

    const programRecord = Array.isArray(item.programs)
      ? item.programs[0]
      : item.programs;
    const program = programRecord as { slug?: string; title?: string } | null;

    const ok = await sendWakafSubuhReminder({
      donorName: item.donor_name,
      email: item.email,
      phone: item.phone,
      channel: item.channel,
      programSlug: program?.slug,
      programTitle: program?.title ?? "Wakaf Subuh",
      suggestedAmount: Number(item.suggested_amount),
      unsubscribeToken: item.unsubscribe_token,
    });

    if (ok) {
      sentCount += 1;
      await supabaseAdmin
        .from("wakaf_reminders")
        .update({ last_sent_at: now.toISOString() })
        .eq("id", item.id);
    }
  }

  return NextResponse.json({
    ok: true,
    checked: reminders.length,
    sent: sentCount,
  });
}

function isDueForDispatch(
  frequency: string,
  lastSentAt: string | null,
  now: Date,
): boolean {
  if (!lastSentAt) return true;
  const elapsedHours = (now.getTime() - new Date(lastSentAt).getTime()) / 3_600_000;
  if (frequency === "daily") return elapsedHours >= 20;
  if (frequency === "weekly") return elapsedHours >= 24 * 6.5;
  if (frequency === "monthly") return elapsedHours >= 24 * 27;
  return false;
}
