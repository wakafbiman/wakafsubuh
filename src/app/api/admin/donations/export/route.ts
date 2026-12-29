import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * GET /api/admin/donations/export?status=settlement&program=wakaf-air
 * Exports verified donation ledger to Excel-compatible UTF-8 CSV (admin/finance only).
 */
export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "finance"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const status = request.nextUrl.searchParams.get("status");
  const programSlug = request.nextUrl.searchParams.get("program");

  let query = supabase
    .from("donations")
    .select(
      "order_id, donor_name, donor_email, donor_phone, is_anonymous, amount, status, payment_type, referral_code, paid_at, created_at, programs(slug, title)",
    )
    .order("created_at", { ascending: false })
    .limit(5000);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error || !data) {
    return NextResponse.json({ error: "Gagal mengambil data transaksi" }, { status: 500 });
  }

  const rows = data.filter((row) => {
    if (!programSlug || programSlug === "all") return true;
    const prog = Array.isArray(row.programs) ? row.programs[0] : row.programs;
    return (prog as { slug?: string } | null)?.slug === programSlug;
  });

  const headers = [
    "Order ID",
    "Tanggal Dibuat",
    "Tanggal Lunas",
    "Status",
    "Program",
    "Nominal (IDR)",
    "Metode Pembayaran",
    "Kode Relawan",
    "Nama Wakif",
    "Anonim",
    "Email",
    "Telepon",
  ];

  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => {
      const prog = Array.isArray(row.programs) ? row.programs[0] : row.programs;
      const programTitle = (prog as { title?: string } | null)?.title ?? "-";
      return [
        row.order_id,
        row.created_at,
        row.paid_at ?? "",
        row.status,
        programTitle,
        row.amount,
        row.payment_type ?? "",
        row.referral_code ?? "",
        row.donor_name,
        row.is_anonymous ? "Ya" : "Tidak",
        row.donor_email,
        row.donor_phone,
      ]
        .map(csvEscape)
        .join(",");
    }),
  ];

  const dateStamp = new Date().toISOString().slice(0, 10);
  // Prepend UTF-8 BOM so Indonesian characters open cleanly in Microsoft Excel
  const csvBody = `\uFEFF${lines.join("\r\n")}`;

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wakaf-subuh-donasi-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
