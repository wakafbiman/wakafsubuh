import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/donasi", label: "Transaksi Wakaf" },
  { href: "/admin/program", label: "Program Wakaf" },
  { href: "/admin/kabar", label: "Kabar Wakaf" },
  { href: "/admin/laporan", label: "Laporan PDF" },
  { href: "/admin/pengingat", label: "Pengingat Subuh" },
];

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 border-r border-[var(--border-subtle)] bg-white p-5 md:block">
        <p className="text-sm font-bold text-[var(--brand-primary)]">
          Wakaf Subuh Admin
        </p>
        <p className="text-xs text-[var(--text-muted)]">BIMAN Foundation</p>

        <nav aria-label="Navigasi admin" className="mt-6 space-y-1">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-slate-100 hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-4">
          <Link
            href="/"
            className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            ← Lihat Situs Publik
          </Link>
        </div>
      </aside>

      <div className="flex-1 p-6 md:p-8">{children}</div>
    </div>
  );
}
