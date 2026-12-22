"use client";

import { Printer, RefreshCw, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

interface DonationStatusActionsProps {
  status: string;
  programTitle: string;
}

export function DonationStatusActions({
  status,
  programTitle,
}: DonationStatusActionsProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const shareText = encodeURIComponent(
    `Alhamdulillah, saya baru saja menunaikan Wakaf Subuh untuk ${programTitle} melalui Nazhir Wakaf BIMAN Foundation. Mari awali pagi dengan keberkahan wakaf mulai Rp10.000 di ${SITE_CONFIG.url}`,
  );

  function handleRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 700);
  }

  return (
    <div className="no-print flex flex-wrap gap-3">
      {status === "pending" ? (
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--brand-primary-dark)]"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Cek Status Pembayaran
        </button>
      ) : null}

      {status === "settlement" ? (
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-bold text-[var(--brand-subuh)] transition hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Cetak / Simpan PDF Bukti Wakaf
        </button>
      ) : null}

      <a
        href={`https://wa.me/?text=${shareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#166534]"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Bagikan Kebaikan via WhatsApp
      </a>
    </div>
  );
}
