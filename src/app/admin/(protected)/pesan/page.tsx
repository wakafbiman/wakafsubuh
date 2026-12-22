import { formatDateTimeWib } from "@/lib/format";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPesanPage() {
  const supabase = createSupabaseAdminClient();
  let messages: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    status: string;
    created_at: string;
  }[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    messages = data ?? [];
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Pesan Masuk (/hubungi-kami)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Pertanyaan dari calon wakif, korporasi, dan permintaan konfirmasi transaksi.
        </p>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
        {messages.length === 0 ? (
          <p className="p-8 text-center text-sm text-[var(--text-muted)]">
            Belum ada pesan masuk dari halaman Hubungi Kami.
          </p>
        ) : (
          messages.map((msg) => (
            <article key={msg.id} className="space-y-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--brand-subuh)]">
                  {msg.name} ({msg.email}
                  {msg.phone ? ` • ${msg.phone}` : ""})
                </span>
                <span className="text-[var(--text-muted)]">
                  {formatDateTimeWib(msg.created_at)}
                </span>
              </div>
              <h2 className="text-sm font-bold">{msg.subject}</h2>
              <p className="whitespace-pre-line text-sm text-[var(--text-muted)]">
                {msg.message}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
