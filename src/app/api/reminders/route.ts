import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createReminderSchema } from "@/lib/validations";

/**
 * POST /api/reminders
 * Registers a recurring Wakaf Subuh reminder subscription.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = createReminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Periksa kembali data pengingat Subuh Anda.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Konfigurasi database server belum tersedia." },
      { status: 503 },
    );
  }

  const input = parsed.data;
  let programId: string | null = null;

  if (input.programSlug) {
    const { data: program } = await supabaseAdmin
      .from("programs")
      .select("id")
      .eq("slug", input.programSlug)
      .single();
    programId = program?.id ?? null;
  }

  const { error } = await supabaseAdmin.from("wakaf_reminders").insert({
    donor_name: input.donorName,
    email: input.email || null,
    phone: input.phone || null,
    program_id: programId,
    suggested_amount: input.suggestedAmount,
    frequency: input.frequency,
    channel: input.channel,
    preferred_time_wib: `${input.preferredTimeWib}:00`,
    is_active: true,
  });

  if (error) {
    console.error("[reminders] insert failed:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengingat Wakaf Subuh." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        "Alhamdulillah! Pengingat Wakaf Subuh Anda telah aktif. Anda dapat berhenti berlangganan kapan saja.",
    },
    { status: 201 },
  );
}

/**
 * GET /api/reminders?unsubscribe=<token>
 * One-click unsubscribe handler for WhatsApp/Email reminder links.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("unsubscribe");
  if (!token) {
    return NextResponse.json({ error: "Token tidak ditemukan." }, { status: 400 });
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data, error } = await supabaseAdmin
    .from("wakaf_reminders")
    .update({ is_active: false })
    .eq("unsubscribe_token", token)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Tautan berhenti berlangganan tidak valid atau sudah nonaktif." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Pengingat Wakaf Subuh Anda telah dinonaktifkan.",
  });
}
