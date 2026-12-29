import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { adminReportSchema } from "@/lib/admin-validations";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/admin/reports
 * Supports either multipart/form-data (uploads PDF to Supabase Storage `reports` bucket)
 * or application/json (saves an external PDF URL).
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "finance"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let payload: Record<string, unknown> = {};

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    let pdfUrl = String(formData.get("pdf_url") ?? "").trim();

    if (file instanceof File && file.size > 0) {
      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: "File laporan harus berformat PDF." },
          { status: 422 },
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const storagePath = `laporan-${Date.now()}-${safeName}`;
      const arrayBuffer = await file.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("reports")
        .upload(storagePath, Buffer.from(arrayBuffer), {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          {
            error: `Upload PDF ke Supabase Storage gagal: ${uploadError.message}. Pastikan migrasi 0002_storage_and_helpers.sql sudah dijalankan.`,
          },
          { status: 400 },
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from("reports")
        .getPublicUrl(storagePath);
      pdfUrl = publicUrlData.publicUrl;
    }

    payload = {
      report_year: Number(formData.get("report_year")),
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      pdf_url: pdfUrl,
      is_published: formData.get("is_published") !== "false",
    };
  } else {
    try {
      payload = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
    }
  }

  const parsed = adminReportSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data laporan tidak valid", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { id: _ignoreId, ...values } = parsed.data;
  void _ignoreId;

  const { data, error } = await supabase
    .from("annual_reports")
    .insert(values)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("reports");
  revalidatePath("/laporan");
  return NextResponse.json({ ok: true, report: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "finance"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const body = (await request.json()) as { id?: string; is_published?: boolean };
  if (!body.id || typeof body.is_published !== "boolean") {
    return NextResponse.json({ error: "Parameter tidak valid" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("annual_reports")
    .update({ is_published: body.is_published })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("reports");
  revalidatePath("/laporan");
  return NextResponse.json({ ok: true, report: data });
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "finance"]);
  if (errorResponse) return errorResponse;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID laporan diperlukan" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await supabase.from("annual_reports").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("reports");
  revalidatePath("/laporan");
  return NextResponse.json({ ok: true });
}
