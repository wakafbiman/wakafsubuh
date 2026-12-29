"use client";

import {
  BellRing,
  FileText,
  FolderHeart,
  LayoutDashboard,
  LogOut,
  Mail,
  MailCheck,
  Menu,
  Newspaper,
  ReceiptText,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminSession } from "@/lib/admin-auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, superadminOnly: false },
  { href: "/admin/donasi", label: "Transaksi Wakaf", icon: ReceiptText, superadminOnly: false },
  { href: "/admin/relawan", label: "Relawan & Referral", icon: Users, superadminOnly: false },
  { href: "/admin/program", label: "Program Wakaf", icon: FolderHeart, superadminOnly: false },
  { href: "/admin/kabar", label: "Kabar Wakaf", icon: Newspaper, superadminOnly: false },
  { href: "/admin/laporan", label: "Laporan PDF", icon: FileText, superadminOnly: false },
  { href: "/admin/pengingat", label: "Pengingat Subuh", icon: BellRing, superadminOnly: false },
  { href: "/admin/pesan", label: "Pesan Masuk", icon: Mail, superadminOnly: false },
  { href: "/admin/kwitansi", label: "Kwitansi & WA", icon: MailCheck, superadminOnly: true },
];

interface AdminSidebarProps {
  session: AdminSession | null;
  supabaseReady: boolean;
}

export function AdminSidebar({ session, supabaseReady }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (!supabaseReady) return;
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const navContent = (
    <>
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-1 shadow-sm">
          <Image
            src="/logo.png"
            alt="Logo Wakaf Subuh"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
        </span>
        <div>
          <p className="text-sm font-extrabold text-[var(--brand-subuh)]">
            Wakaf Subuh
          </p>
          <p className="text-xs text-[var(--text-muted)]">Admin BIMAN</p>
        </div>
      </div>

      {session ? (
        <div className="mt-5 rounded-xl bg-[var(--surface-bg)] p-3 text-xs">
          <p className="font-bold text-[var(--brand-subuh)]">{session.fullName}</p>
          <p className="truncate text-[var(--text-muted)]">{session.email}</p>
          <span className="mt-1.5 inline-block rounded-md bg-[var(--brand-primary-soft)] px-2 py-0.5 font-bold uppercase text-[var(--brand-primary)]">
            {session.role}
          </span>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-bold">Mode Preview Lokal</p>
          <p className="mt-0.5 text-amber-800">
            Hubungkan Supabase di <code>.env.local</code> untuk mengaktifkan login &amp; simpan data.
          </p>
        </div>
      )}

      <nav aria-label="Navigasi admin" className="mt-5 space-y-1">
        {ADMIN_NAV.filter(
          (item) =>
            !item.superadminOnly ||
            !supabaseReady ||
            session?.role === "superadmin",
        ).map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-[var(--brand-primary)] text-white shadow-sm"
                  : "text-[var(--text-muted)] hover:bg-slate-100 hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <Link
          href="/"
          className="block rounded-lg px-3 py-2 text-xs font-bold text-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)]"
        >
          ← Lihat Situs Publik
        </Link>
        {session ? (
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? "Keluar..." : "Keluar (Sign Out)"}
          </button>
        ) : null}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-white p-5 lg:block">
        {navContent}
      </aside>

      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4 py-3 lg:hidden">
        <span className="text-sm font-extrabold text-[var(--brand-subuh)]">
          Wakaf Subuh Admin
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle menu admin"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-b border-[var(--border-subtle)] bg-white p-5 shadow-md lg:hidden">
          {navContent}
        </div>
      ) : null}
    </>
  );
}
