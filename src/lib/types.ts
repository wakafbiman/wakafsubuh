export type ProgramCategory = "sosial" | "produktif";

export type DonationStatus =
  | "pending"
  | "settlement"
  | "expire"
  | "cancel"
  | "deny"
  | "refund";

export type ReminderFrequency = "daily" | "weekly" | "monthly";
export type ReminderChannel = "whatsapp" | "email" | "both";

export interface ImpactMetric {
  label: string;
  value: string;
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  category: ProgramCategory;
  summary: string;
  description: string;
  cover_image_url: string | null;
  target_amount: number;
  collected_amount: number;
  donor_count: number;
  impact_metrics: ImpactMetric[];
  is_featured: boolean;
  is_active: boolean;
}

/**
 * Strictly non-PII public representation of a settled donation.
 * Never includes donor_email, donor_phone, or raw Midtrans transaction data.
 */
export interface PublicDonation {
  id: string;
  display_name: string;
  program_slug: string;
  program_title: string;
  amount: number;
  donor_prayer: string | null;
  paid_at: string;
}

export interface WakafStats {
  total_collected: number;
  total_donations: number;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  cover_image_url: string | null;
  category: string;
  status: "draft" | "published";
  published_at: string | null;
}

export interface AnnualReport {
  id: string;
  report_year: number;
  title: string;
  description: string;
  pdf_url: string;
  cover_image_url: string | null;
  published_at: string;
}
