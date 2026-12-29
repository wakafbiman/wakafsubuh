import { cookies } from "next/headers";
import {
  type ActiveReferralInfo,
  normalizeReferralCode,
  REFERRAL_COOKIE_NAME,
} from "./referral";
import { createSupabaseAdminClient } from "./supabase/admin";

/**
 * Resolves the active volunteer referral for the current request.
 * Priority: explicit URL ?ref= parameter (last-click wins) > 7-day ws_ref cookie.
 * Returns only non-PII public fields (code, fullName, teamName).
 */
export async function resolveActiveReferral(
  queryRef?: string | null,
): Promise<ActiveReferralInfo | null> {
  const cookieStore = await cookies();
  const cookieRef = cookieStore.get(REFERRAL_COOKIE_NAME)?.value;
  const candidate = normalizeReferralCode(queryRef) || normalizeReferralCode(cookieRef);
  if (!candidate) return null;

  const supabase = createSupabaseAdminClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("volunteers")
    .select("code, full_name, team_name")
    .eq("code", candidate)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;

  return {
    code: data.code,
    fullName: data.full_name,
    teamName: data.team_name,
  };
}
