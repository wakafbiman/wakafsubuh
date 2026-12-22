export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Ringkasan Nazhir Wakaf</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Dashboard manajemen transaksi wakaf, program, berita penyaluran, laporan tahunan, dan pengingat Subuh. (Auth guard Supabase akan dihubungkan pada fase Admin Dashboard).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          "Total Wakaf Terverifikasi",
          "Wakaf Hari Ini",
          "Program Aktif",
          "Subscriber Pengingat Subuh",
        ].map((label) => (
          <div
            key={label}
            className="rounded-xl border border-[var(--border-subtle)] bg-white p-5"
          >
            <p className="text-xs text-[var(--text-muted)]">{label}</p>
            <p className="mt-2 text-2xl font-bold">—</p>
          </div>
        ))}
      </div>
    </div>
  );
}
