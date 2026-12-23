import {
  DEFAULT_RECEIPT_SETTINGS,
  type ReceiptSettings,
} from "./receipt-templates";
import { createSupabaseAdminClient } from "./supabase/admin";

/**
 * Loads the editable receipt design & WhatsApp template settings from Supabase.
 * Falls back to DEFAULT_RECEIPT_SETTINGS if the table is not yet migrated.
 */
export async function getReceiptSettings(): Promise<ReceiptSettings> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return DEFAULT_RECEIPT_SETTINGS;

  const { data, error } = await supabase
    .from("receipt_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_RECEIPT_SETTINGS;
  }

  return {
    ...DEFAULT_RECEIPT_SETTINGS,
    ...(data as Partial<ReceiptSettings>),
    id: "default",
  };
}
