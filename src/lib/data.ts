import { createSupabaseServerClient } from "./supabase/server";
import type { AnnualReport, Article, Program, PublicDonation, WakafStats } from "./types";

const FALLBACK_PROGRAMS: Program[] = [
  {
    id: "seed-1",
    slug: "wakaf-produktif",
    title: "Wakaf Produktif",
    category: "produktif",
    summary:
      "Optimasi dana wakaf melalui pembiayaan dan pengembangan UMKM serta aset produktif berkelanjutan.",
    description: "",
    cover_image_url: null,
    target_amount: 500_000_000,
    collected_amount: 145_000_000,
    donor_count: 312,
    impact_metrics: [{ label: "UMKM Terbantu", value: "12 Mitra" }],
    is_featured: true,
    is_active: true,
  },
  {
    id: "seed-2",
    slug: "wakaf-air",
    title: "Wakaf Air",
    category: "sosial",
    summary:
      "Pengadaan sumur bor, pompa air, dan infrastruktur air bersih untuk desa dan wilayah kekeringan.",
    description: "",
    cover_image_url: null,
    target_amount: 150_000_000,
    collected_amount: 64_500_000,
    donor_count: 198,
    impact_metrics: [{ label: "Titik Sumur Bor", value: "4 Lokasi" }],
    is_featured: true,
    is_active: true,
  },
  {
    id: "seed-3",
    slug: "wakaf-energi",
    title: "Wakaf Energi",
    category: "sosial",
    summary:
      "Pembangunan pembangkit listrik tenaga surya (PLTS) untuk masjid, pesantren, dan fasilitas umat.",
    description: "",
    cover_image_url: null,
    target_amount: 200_000_000,
    collected_amount: 42_000_000,
    donor_count: 105,
    impact_metrics: [{ label: "Masjid Bertenaga Surya", value: "2 Masjid" }],
    is_featured: true,
    is_active: true,
  },
  {
    id: "seed-4",
    slug: "wakaf-pendidikan",
    title: "Wakaf Pendidikan",
    category: "sosial",
    summary:
      "Dukungan sarana edukasi, science kit, dan pengembangan fasilitas belajar generasi penerus.",
    description: "",
    cover_image_url: null,
    target_amount: 150_000_000,
    collected_amount: 25_000_000,
    donor_count: 89,
    impact_metrics: [{ label: "Santri Penerima Manfaat", value: "500+" }],
    is_featured: true,
    is_active: true,
  },
  {
    id: "seed-5",
    slug: "wakaf-quran",
    title: "Wakaf Quran",
    category: "sosial",
    summary:
      "Pengadaan dan distribusi mushaf Al-Quran untuk santri tahfidz, mushola, dan pelosok negeri.",
    description: "",
    cover_image_url: null,
    target_amount: 100_000_000,
    collected_amount: 18_297_525,
    donor_count: 140,
    impact_metrics: [{ label: "Mushaf Tersalurkan", value: "1.200+" }],
    is_featured: false,
    is_active: true,
  },
  {
    id: "seed-6",
    slug: "wakaf-masjid",
    title: "Wakaf Masjid",
    category: "sosial",
    summary:
      "Pembangunan, renovasi, dan penyediaan fasilitas ibadah yang nyaman bagi jamaah.",
    description: "",
    cover_image_url: null,
    target_amount: 250_000_000,
    collected_amount: 95_000_000,
    donor_count: 420,
    impact_metrics: [{ label: "Masjid & Mushola", value: "7 Lokasi" }],
    is_featured: true,
    is_active: true,
  },
];

export async function getActivePrograms(): Promise<Program[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return FALLBACK_PROGRAMS;

  const { data, error } = await supabase
    .from("programs")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_PROGRAMS;
  return data as Program[];
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const programs = await getActivePrograms();
  return programs.find((p) => p.slug === slug) ?? null;
}

export async function getWakafStats(): Promise<WakafStats> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { total_collected: 294_797_525, total_donations: 1264 };
  }

  const { data, error } = await supabase
    .from("public_wakaf_stats")
    .select("total_collected, total_donations")
    .single();

  if (error || !data) {
    return { total_collected: 0, total_donations: 0 };
  }
  return data as WakafStats;
}

export async function getRecentPublicDonations(limit = 9): Promise<PublicDonation[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("public_recent_donations")
    .select("id, display_name, program_slug, program_title, amount, donor_prayer, paid_at")
    .limit(limit);

  if (error || !data) return [];
  return data as PublicDonation[];
}

export async function getPublishedArticles(limit = 12): Promise<Article[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as Article[];
}

export async function getAnnualReports(): Promise<AnnualReport[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("annual_reports")
    .select("*")
    .eq("is_published", true)
    .order("report_year", { ascending: false });

  if (error || !data) return [];
  return data as AnnualReport[];
}
