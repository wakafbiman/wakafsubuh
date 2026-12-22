"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileStickyCta() {
  const pathname = usePathname();

  // Hide on status/receipt pages or admin pages
  if (pathname.startsWith("/wakaf/status") || pathname.startsWith("/admin")) {
    return null;
  }

  const targetHref =
    pathname === "/" || pathname.startsWith("/program/")
      ? "#form-wakaf"
      : "/#form-wakaf";

  return (
    <div className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--border-subtle)] bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(11,46,51,0.08)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[var(--brand-subuh)]">
            Awali Pagi dengan Wakaf
          </p>
          <p className="text-xs text-[var(--text-muted)]">Mulai dari Rp10.000</p>
        </div>
        <Link
          href={targetHref}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--brand-dawn)] px-5 py-2.5 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
        >
          Wakaf Sekarang
        </Link>
      </div>
    </div>
  );
}
