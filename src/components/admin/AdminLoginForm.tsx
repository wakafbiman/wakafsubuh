"use client";

import { Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  supabaseReady: boolean;
  redirectTo: string;
  initialError?: string | null;
}

export function AdminLoginForm({
  supabaseReady,
  redirectTo,
  initialError = null,
}: AdminLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  useEffect(() => {
    if (initialError && supabaseReady) {
      // Clear non-admin session so the user can immediately log in with a valid admin account
      const supabase = createSupabaseBrowserClient();
      void supabase.auth.signOut();
    }
  }, [initialError, supabaseReady]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabaseReady) {
      setErrorMsg(
        "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.",
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg("Email atau kata sandi salah, atau akun belum terdaftar.");
        return;
      }

      window.location.assign(redirectTo || "/admin");
    } catch {
      setErrorMsg("Gagal terhubung ke layanan autentikasi Supabase.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-white p-7 shadow-xl sm:p-8">
      <div className="space-y-2 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-2 shadow-sm">
          <Image
            src="/logo.png"
            alt="Logo Wakaf Subuh"
            width={40}
            height={40}
            priority
            className="h-10 w-10 object-contain"
          />
        </span>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Login Admin Wakaf Subuh
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Khusus staf Nazhir Wakaf BIMAN Foundation (terlindungi Supabase Auth &amp; RLS)
        </p>
      </div>

      {!supabaseReady ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          <p className="font-bold">Supabase belum terhubung</p>
          <p className="mt-1">
            Isi <code>.env.local</code> dengan kredensial Supabase Anda, jalankan migrasi SQL, lalu buat akun admin di Supabase Auth dan masukkan ke tabel <code>admin_profiles</code>.
          </p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="block text-xs font-semibold">
            Email Admin
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@wakafsubuh.com"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-xs font-semibold">
            Kata Sandi
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
          />
        </div>

        {errorMsg ? (
          <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-primary-dark)] disabled:opacity-60"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          {isLoading ? "Memverifikasi..." : "Masuk ke Dashboard"}
        </button>
      </form>

      <div className="text-center">
        <Link
          href="/"
          className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
        >
          ← Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
