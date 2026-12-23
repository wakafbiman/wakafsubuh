"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-lg"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-1 shadow-sm">
            <Image
              src="/logo.png"
              alt="Logo Wakaf Subuh"
              width={32}
              height={32}
              priority
              className="h-8 w-8 object-contain"
            />
          </span>
          <span className="flex flex-col">
            <span className="text-base font-extrabold leading-tight tracking-tight text-[var(--brand-subuh)]">
              {SITE_CONFIG.name}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Nazhir BIMAN Foundation
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 lg:flex">
          {SITE_CONFIG.navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-semibold transition ${
                  isActive
                    ? "text-[var(--brand-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--brand-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/#form-wakaf"
            className="hidden min-h-10 items-center justify-center rounded-xl bg-[var(--brand-dawn)] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-dawn-hover)] sm:inline-flex"
          >
            Wakaf Sekarang
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--brand-subuh)] hover:bg-slate-50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Navigasi mobile"
          className="border-t border-[var(--border-subtle)] bg-white px-4 py-4 shadow-lg lg:hidden"
        >
          <ul className="space-y-1">
            {SITE_CONFIG.navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                        : "text-[var(--text-primary)] hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <Link
              href="/#form-wakaf"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand-dawn)] px-4 py-3 text-sm font-bold text-white"
            >
              Tunaikan Wakaf Sekarang
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
