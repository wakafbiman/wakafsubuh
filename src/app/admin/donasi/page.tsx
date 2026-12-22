export default function AdminDonasiPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Transaksi Wakaf</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Daftar transaksi Midtrans (filter status settlement/pending/expire, detail wakif terlindungi RLS admin, dan ekspor CSV).
      </p>
    </div>
  );
}
