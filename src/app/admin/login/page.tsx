import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isSupabaseConfigured } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const { next } = await searchParams;
  const supabaseReady = isSupabaseConfigured();

  return (
    <main className="dawn-hero flex min-h-screen items-center justify-center px-4 py-12">
      <AdminLoginForm
        supabaseReady={supabaseReady}
        redirectTo={next && next.startsWith("/admin") ? next : "/admin"}
      />
    </main>
  );
}
