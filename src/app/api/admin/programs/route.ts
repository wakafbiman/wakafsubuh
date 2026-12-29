import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { adminProgramSchema } from "@/lib/admin-validations";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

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

  const parsed = adminProgramSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi program gagal", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { id: _ignoreId, ...values } = parsed.data;
  void _ignoreId;

  const { data, error } = await supabase
    .from("programs")
    .insert(values)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal menambah program wakaf" },
      { status: 400 },
    );
  }

  revalidateTag("programs");
  revalidatePath("/");
  revalidatePath("/program");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, program: data }, { status: 201 });
}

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

  const parsed = adminProgramSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "ID atau data program tidak valid" },
      { status: 422 },
    );
  }

  const { id, ...values } = parsed.data;
  const { data, error } = await supabase
    .from("programs")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal memperbarui program" },
      { status: 400 },
    );
  }

  revalidateTag("programs");
  revalidatePath("/");
  revalidatePath("/program");
  revalidatePath(`/program/${data.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, program: data });
}
