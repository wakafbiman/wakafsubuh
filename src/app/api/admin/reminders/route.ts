import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const body = (await request.json()) as { id?: string; is_active?: boolean };
  if (!body.id || typeof body.is_active !== "boolean") {
    return NextResponse.json({ error: "Parameter tidak valid" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("wakaf_reminders")
    .update({ is_active: body.is_active })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, reminder: data });
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin"]);
  if (errorResponse) return errorResponse;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID pengingat diperlukan" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await supabase.from("wakaf_reminders").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
