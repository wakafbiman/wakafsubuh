import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  adminBulkVolunteersSchema,
  adminVolunteerSchema,
} from "@/lib/admin-validations";
import {
  buildVolunteerCode,
  extractMemberSequence,
  parseTeamName,
} from "@/lib/referral";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/admin/volunteers
 * Creates a single volunteer OR bulk-imports up to 1,000 volunteers (mode: "bulk").
 * Automatically generates WSC001-101..WSC010-101 codes per team when `code` is omitted.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  // Load existing codes per team so auto-numbering continues seamlessly (e.g. WSC011-101)
  const { data: existingRows } = await supabase
    .from("volunteers")
    .select("code, team_name");

  const maxSeqByTeam = new Map<string, number>();
  for (const row of existingRows ?? []) {
    const team = String(row.team_name || "").toUpperCase();
    const seq = extractMemberSequence(String(row.code || ""), team);
    if (seq !== null) {
      maxSeqByTeam.set(team, Math.max(maxSeqByTeam.get(team) ?? 0, seq));
    }
  }

  function allocateCode(teamName: string, explicitCode?: string): string | null {
    if (explicitCode && explicitCode.length >= 3) {
      const seq = extractMemberSequence(explicitCode, teamName);
      if (seq !== null) {
        maxSeqByTeam.set(
          teamName,
          Math.max(maxSeqByTeam.get(teamName) ?? 0, seq),
        );
      }
      return explicitCode;
    }

    const parsedTeam = parseTeamName(teamName);
    if (!parsedTeam) return null;

    const nextSeq = (maxSeqByTeam.get(parsedTeam.normalizedTeam) ?? 0) + 1;
    maxSeqByTeam.set(parsedTeam.normalizedTeam, nextSeq);
    return buildVolunteerCode(parsedTeam.normalizedTeam, nextSeq);
  }

  // Bulk CSV Import mode
  if (
    typeof body === "object" &&
    body !== null &&
    (body as { mode?: string }).mode === "bulk"
  ) {
    const parsedBulk = adminBulkVolunteersSchema.safeParse(body);
    if (!parsedBulk.success) {
      return NextResponse.json(
        {
          error:
            "Data impor CSV tidak valid. Pastikan minimal ada kolom team_name (contoh: C101) dan full_name.",
          fieldErrors: parsedBulk.error.flatten().fieldErrors,
        },
        { status: 422 },
      );
    }

    const recordsToInsert: {
      code: string;
      full_name: string;
      team_name: string;
      phone: string | null;
      email: string | null;
      target_amount: number;
      is_active: boolean;
      notes: string | null;
    }[] = [];

    for (let i = 0; i < parsedBulk.data.rows.length; i += 1) {
      const row = parsedBulk.data.rows[i];
      const normalizedTeam =
        parseTeamName(row.team_name)?.normalizedTeam ?? row.team_name;
      const code = allocateCode(normalizedTeam, row.code);
      if (!code) {
        return NextResponse.json(
          {
            error: `Baris ${i + 1} (${row.full_name}): Nama tim "${row.team_name}" tidak memiliki format huruf + angka (contoh: C101) untuk membuat kode otomatis.`,
          },
          { status: 422 },
        );
      }
      recordsToInsert.push({
        code,
        full_name: row.full_name,
        team_name: normalizedTeam,
        phone: row.phone ?? null,
        email: row.email ?? null,
        target_amount: row.target_amount ?? 0,
        is_active: row.is_active ?? true,
        notes: row.notes ?? null,
      });
    }

    const { data, error } = await supabase
      .from("volunteers")
      .upsert(recordsToInsert, { onConflict: "code" })
      .select("*");

    if (error) {
      return NextResponse.json(
        { error: error.message || "Gagal mengimpor data relawan." },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { ok: true, count: data?.length ?? recordsToInsert.length, volunteers: data },
      { status: 201 },
    );
  }

  // Single volunteer creation
  const parsed = adminVolunteerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validasi data relawan gagal.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const normalizedTeam =
    parseTeamName(parsed.data.team_name)?.normalizedTeam ??
    parsed.data.team_name;
  const code = allocateCode(normalizedTeam, parsed.data.code);
  if (!code) {
    return NextResponse.json(
      {
        error:
          'Format nama tim harus huruf + angka (contoh: "C101") agar kode otomatis (WSC001-101) bisa dibuat, atau isi kode secara manual.',
      },
      { status: 422 },
    );
  }

  const { data, error } = await supabase
    .from("volunteers")
    .insert({
      code,
      full_name: parsed.data.full_name,
      team_name: normalizedTeam,
      phone: parsed.data.phone ?? null,
      email: parsed.data.email ?? null,
      target_amount: parsed.data.target_amount ?? 0,
      is_active: parsed.data.is_active ?? true,
      notes: parsed.data.notes ?? null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      {
        error: error.message.includes("duplicate")
          ? `Kode relawan "${code}" sudah terdaftar.`
          : error.message,
      },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true, volunteer: data }, { status: 201 });
}

/**
 * PATCH /api/admin/volunteers
 * Updates an existing volunteer's details or active status.
 */
export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  const parsed = adminVolunteerSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "ID atau data relawan tidak valid." },
      { status: 422 },
    );
  }

  const normalizedTeam =
    parseTeamName(parsed.data.team_name)?.normalizedTeam ??
    parsed.data.team_name;

  const updatePayload: Record<string, unknown> = {
    full_name: parsed.data.full_name,
    team_name: normalizedTeam,
    phone: parsed.data.phone ?? null,
    email: parsed.data.email ?? null,
    target_amount: parsed.data.target_amount ?? 0,
    is_active: parsed.data.is_active ?? true,
    notes: parsed.data.notes ?? null,
    updated_at: new Date().toISOString(),
  };

  if (parsed.data.code) {
    updatePayload.code = parsed.data.code;
  }

  const { data, error } = await supabase
    .from("volunteers")
    .update(updatePayload)
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, volunteer: data });
}

/**
 * DELETE /api/admin/volunteers?id=...
 */
export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin"]);
  if (errorResponse) return errorResponse;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID relawan diperlukan" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await supabase.from("volunteers").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
