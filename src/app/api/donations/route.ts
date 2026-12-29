import { NextRequest, NextResponse } from "next/server";
import { getRecentPublicDonations, getWakafStats } from "@/lib/data";
import { createMidtransSnapTransaction, generateOrderId } from "@/lib/midtrans";
import { normalizeReferralCode, REFERRAL_COOKIE_NAME } from "@/lib/referral";
import { SITE_CONFIG } from "@/lib/site-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createDonationSchema } from "@/lib/validations";

/**
 * GET /api/donations
 * Public, PII-free endpoint returning recent settled donations and aggregate totals.
 */
export async function GET() {
  const [stats, recent] = await Promise.all([
    getWakafStats(),
    getRecentPublicDonations(12),
  ]);

  return NextResponse.json(
    {
      stats,
      recent,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    },
  );
}

/**
 * POST /api/donations
 * Validates donation input via Zod, creates a pending record, and requests a Midtrans Snap token.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 },
    );
  }

  const parsed = createDonationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validasi gagal. Periksa kembali data wakaf Anda.",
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

  const { data: program, error: programError } = await supabaseAdmin
    .from("programs")
    .select("id, slug, title")
    .eq("slug", input.programSlug)
    .eq("is_active", true)
    .single();

  if (programError || !program) {
    return NextResponse.json(
      { error: "Program wakaf tidak ditemukan atau sudah tidak aktif." },
      { status: 404 },
    );
  }

  const orderId = generateOrderId();
  const finishUrl = `${SITE_CONFIG.url}/wakaf/status/${encodeURIComponent(orderId)}`;

  // Resolve volunteer referral from form input or 7-day ws_ref cookie
  const cookieRef = request.cookies.get(REFERRAL_COOKIE_NAME)?.value;
  const candidateCode =
    normalizeReferralCode(input.referralCode) ||
    normalizeReferralCode(cookieRef);

  let volunteerId: string | null = null;
  let resolvedReferralCode: string | null = null;

  if (candidateCode) {
    const { data: volunteer } = await supabaseAdmin
      .from("volunteers")
      .select("id, code")
      .eq("code", candidateCode)
      .eq("is_active", true)
      .maybeSingle();

    if (volunteer) {
      volunteerId = volunteer.id;
      resolvedReferralCode = volunteer.code;
    } else if (input.referralCode && !cookieRef) {
      // Only show error when wakif manually typed a non-existent code (never break stale cookies)
      return NextResponse.json(
        {
          error: `Kode relawan "${candidateCode}" tidak ditemukan atau sudah tidak aktif. Kosongkan jika tidak menggunakan kode relawan.`,
        },
        { status: 422 },
      );
    }
  }

  const { error: insertError } = await supabaseAdmin.from("donations").insert({
    order_id: orderId,
    program_id: program.id,
    donor_name: input.donorName,
    donor_email: input.donorEmail,
    donor_phone: input.donorPhone,
    donor_prayer: input.donorPrayer || null,
    is_anonymous: input.isAnonymous,
    amount: input.amount,
    status: "pending",
    volunteer_id: volunteerId,
    referral_code: resolvedReferralCode,
  });

  if (insertError) {
    console.error("[donations] insert failed:", insertError);
    return NextResponse.json(
      { error: "Gagal mencatat transaksi wakaf. Silakan coba lagi." },
      { status: 500 },
    );
  }

  try {
    const snap = await createMidtransSnapTransaction({
      orderId,
      amount: input.amount,
      programTitle: program.title,
      donorName: input.donorName,
      donorEmail: input.donorEmail,
      donorPhone: input.donorPhone,
      finishUrl,
    });

    await supabaseAdmin
      .from("donations")
      .update({
        snap_token: snap.token,
        snap_redirect_url: snap.redirect_url,
      })
      .eq("order_id", orderId);

    return NextResponse.json(
      {
        orderId,
        snapToken: snap.token,
        redirectUrl: snap.redirect_url,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[donations] Midtrans Snap error:", err);
    return NextResponse.json(
      { error: "Gagal terhubung ke gateway pembayaran Midtrans." },
      { status: 502 },
    );
  }
}
