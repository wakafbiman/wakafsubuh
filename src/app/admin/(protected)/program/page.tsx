import { ProgramManager } from "@/components/admin/ProgramManager";
import { getActivePrograms } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Program } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProgramPage() {
  const supabase = createSupabaseAdminClient();
  let programs: Program[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("programs")
      .select("*")
      .order("sort_order", { ascending: true });
    programs = (data as Program[]) ?? [];
  }

  if (programs.length === 0) {
    programs = await getActivePrograms();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--brand-subuh)]">
          Manajemen Program Wakaf
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kelola program Wakaf Sosial dan Wakaf Produktif, target penghimpunan, serta metrik dampak nyata.
        </p>
      </div>

      <ProgramManager initialPrograms={programs} />
    </div>
  );
}
