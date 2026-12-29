import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { SITE_CONFIG } from "@/lib/site-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * GET /api/admin/volunteers/export?team=C101&from=2026-01-01&to=2026-12-31
 * Exports all volunteers with their personalized /r/CODE link and live Midtrans-verified achievements.
 */
export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor", "finance"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const teamFilter = request.nextUrl.searchParams.get("team");
  const fromDate = request.nextUrl.searchParams.get("from");
  const toDate = request.nextUrl.searchParams.get("to");

  let volQuery = supabase
    .from("volunteers")
    .select("id, code, full_name, team_name, phone, email, target_amount, is_active")
    .order("team_name", { ascending: true })
    .order("code", { ascending: true })
    .limit(5000);

  if (teamFilter && teamFilter !== "all") {
    volQuery = volQuery.eq("team_name", teamFilter.toUpperCase());
  }

  let donQuery = supabase
    .from("donations")
    .select("volunteer_id, referral_code, amount, status, paid_at, created_at")
    .not("referral_code", "is", null)
    .limit(10000);

  if (fromDate) {
    donQuery = donQuery.gte("created_at", `${fromDate}T00:00:00+07:00`);
  }
  if (toDate) {
    donQuery = donQuery.lte("created_at", `${toDate}T23:59:59+07:00`);
  }

  const [{ data: volunteers, error: vErr }, { data: donations }] =
    await Promise.all([volQuery, donQuery]);

  if (vErr || !volunteers) {
    return NextResponse.json(
      { error: "Gagal mengambil data relawan" },
      { status: 500 },
    );
  }

  const statsByCode = new Map<
    string,
    { settledCount: number; settledAmount: number; pendingCount: number }
  >();

  for (const d of donations ?? []) {
    const code = String(d.referral_code || "").toUpperCase();
    if (!code) continue;
    const entry = statsByCode.get(code) ?? {
      settledCount: 0,
      settledAmount: 0,
      pendingCount: 0,
    };
    if (d.status === "settlement") {
      entry.settledCount += 1;
      entry.settledAmount += Number(d.amount);
    } else if (d.status === "pending") {
      entry.pendingCount += 1;
    }
    statsByCode.set(code, entry);
  }

  const siteUrl = SITE_CONFIG.url.replace(/\/$/, "");
  const headers = [
    "Kode Relawan",
    "Nama Relawan",
    "Tim",
    "Telepon",
    "Email",
    "Link Referral",
    "Wakif Lunas",
    "Total Terkumpul (IDR)",
    "Transaksi Pending",
    "Target (IDR)",
    "Status",
  ];

  const lines = [
    headers.map(csvEscape).join(","),
    ...volunteers.map((v) => {
      const s = statsByCode.get(v.code) ?? {
        settledCount: 0,
        settledAmount: 0,
        pendingCount: 0,
      };
      return [
        v.code,
        v.full_name,
        v.team_name,
        v.phone ?? "",
        v.email ?? "",
        `${siteUrl}/r/${encodeURIComponent(v.code)}`,
        s.settledCount,
        s.settledAmount,
        s.pendingCount,
        Number(v.target_amount),
        v.is_active ? "Aktif" : "Nonaktif",
      ]
        .map(csvEscape)
        .join(",");
    }),
  ];

  const csvBody = `\uFEFF${lines.join("\r\n")}`;
  const today = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wakafsubuh-relawan-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
