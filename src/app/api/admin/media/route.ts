import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase media bucket limit)

/**
 * POST /api/admin/media
 * Admin-only image upload endpoint for Kabar Wakaf & Program photos.
 * Uploads to Supabase Storage public `media` bucket and returns its public URL.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(["superadmin", "editor"]);
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Konfigurasi storage server belum tersedia." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Format unggahan tidak valid." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  const folderRaw = String(formData.get("folder") || "kabar");
  const folder = /^[a-z0-9-]+$/i.test(folderRaw) ? folderRaw.toLowerCase() : "kabar";

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Pilih file gambar terlebih dahulu." },
      { status: 400 },
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, atau WebP." },
      { status: 422 },
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 5 MB." },
      { status: 422 },
    );
  }

  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const ext = extMap[file.type] ?? "jpg";
  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "foto";

  const path = `${folder}/${Date.now()}-${baseName}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("media")
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Gagal mengunggah gambar: ${uploadError.message}` },
      { status: 400 },
    );
  }

  const { data: publicUrlData } = supabase.storage
    .from("media")
    .getPublicUrl(path);

  return NextResponse.json(
    { ok: true, url: publicUrlData.publicUrl, path },
    { status: 201 },
  );
}
