import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { contactFormSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Mohon lengkapi formulir kontak dengan benar.",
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

  const { error } = await supabaseAdmin.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    console.error("[contact] insert failed:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan. Silakan hubungi kami via WhatsApp." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { ok: true, message: "Terima kasih! Pesan Anda telah kami terima." },
    { status: 201 },
  );
}
