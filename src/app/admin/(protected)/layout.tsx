import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getAdminSession, isSupabaseConfigured } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabaseReady = isSupabaseConfigured();
  const session = supabaseReady ? await getAdminSession() : null;

  // Enforce strict auth + admin_profiles check whenever Supabase is configured
  if (supabaseReady && !session) {
    redirect("/admin/login?error=unauthorized");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-bg)] lg:flex-row">
      <AdminSidebar session={session} supabaseReady={supabaseReady} />
      <main className="flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
