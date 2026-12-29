import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { adminArticleSchema } from "@/lib/admin-validations";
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

  const parsed = adminArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validasi artikel gagal", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { id: _ignoreId, ...values } = parsed.data;
  void _ignoreId;

  const { data, error } = await supabase
    .from("articles")
    .insert({
      ...values,
      published_at: values.status === "published" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("articles");
  revalidatePath("/");
  revalidatePath("/kabar");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, article: data }, { status: 201 });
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

  const parsed = adminArticleSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "ID atau data artikel tidak valid" }, { status: 422 });
  }

  const { id, ...values } = parsed.data;
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from("articles")
    .update({
      ...values,
      published_at: values.status === "published" ? nowIso : null,
      updated_at: nowIso,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("articles");
  revalidatePath("/");
  revalidatePath("/kabar");
  revalidatePath(`/kabar/${data.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, article: data });
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor"]);
  if (errorResponse) return errorResponse;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID artikel diperlukan" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("articles");
  revalidatePath("/");
  revalidatePath("/kabar");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true });
}
