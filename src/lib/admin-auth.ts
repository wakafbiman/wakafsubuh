import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "./supabase/admin";
import { createSupabaseServerClient } from "./supabase/server";

export type AdminRole = "superadmin" | "editor" | "finance";

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/**
 * Verifies the logged-in Supabase user AND checks membership in public.admin_profiles.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  // Use admin client (or RLS-aware server client) to check admin_profiles membership
  const db = createSupabaseAdminClient() ?? supabase;
  const { data: profile, error: profileError } = await db
    .from("admin_profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) return null;

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile.full_name,
    role: profile.role as AdminRole,
  };
}

/**
 * Guard helper for all /api/admin/* route handlers.
 */
export async function requireAdminApi(
  allowedRoles?: AdminRole[],
): Promise<
  | { session: AdminSession; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Supabase belum dikonfigurasi pada environment server." },
        { status: 503 },
      ),
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Akses ditolak. Silakan login sebagai admin BIMAN Foundation." },
        { status: 401 },
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Peran akun Anda tidak memiliki izin untuk aksi ini." },
        { status: 403 },
      ),
    };
  }

  return { session, errorResponse: null };
}
