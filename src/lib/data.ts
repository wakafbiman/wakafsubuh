import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { AnnualReport, Article, Program, PublicDonation, WakafStats } from "./types";

function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

const FALLBACK_PROGRAMS: Program[] = [
  {
    id: "seed-1",
    slug: "wakaf-produktif",
    title: "Wakaf Produktif",
    category: "produktif",
    summary:
      "Optimasi dana wakaf melalui pembiayaan dan pengembangan UMKM serta aset produktif berkelanjutan.",
    description:
      "Nazhir Wakaf Yayasan BIMAN mengoptimasi dana wakaf produktif melalui penyertaan modal dan pembiayaan usaha mikro/kecil yang amanah. Hasil pengelolaan (mauquf 'alaih) disalurkan kembali untuk kemaslahatan umat secara berkelanjutan.",
    cover_image_url: null,
    target_amount: 500_000_000,
    collected_amount: 145_000_000,
    donor_count: 312,
    impact_metrics: [
      { label: "UMKM Terbantu", value: "12 Mitra" },
      { label: "Skema Syariah", value: "Murabahah & Mudharabah" },
      { label: "Lokasi", value: "Depok, Bali & Sekitarnya" },
    ],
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
    description:
      "Program pengadaan sumur bor dan pompa air bersih di wilayah rawan kekeringan seperti Desa Ciambar, Sukabumi. Setiap tetes air bersih yang mengalir untuk wudhu dan kebutuhan harian warga menjadi pahala jariyah bagi para wakif.",
    cover_image_url: null,
    target_amount: 150_000_000,
    collected_amount: 64_500_000,
    donor_count: 198,
    impact_metrics: [
      { label: "Titik Sumur Bor", value: "4 Lokasi" },
      { label: "Warga Terbantu", value: "1.400+ Jiwa" },
      { label: "Status", value: "Aktif Berjalan" },
    ],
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
    description:
      "Menghadirkan energi bersih ramah lingkungan melalui pemasangan panel surya (PLTS) di masjid dan pesantren seperti Yayasan Al Hidayah Condet, sehingga menghemat biaya listrik operasional dakwah dan pendidikan tahfidz.",
    cover_image_url: null,
    target_amount: 200_000_000,
    collected_amount: 42_000_000,
    donor_count: 105,
    impact_metrics: [
      { label: "Masjid Bertenaga Surya", value: "2 Masjid" },
      { label: "Efisiensi Listrik", value: "Hingga 40%" },
      { label: "Energi Bersih", value: "PLTS Atap" },
    ],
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
    description:
      "Mendorong lahirnya generasi muslim unggul melalui penyaluran sarana pembelajaran, science kit bersama Rumah Sains Indonesia, dan dukungan fasilitas pesantren serta rumah belajar.",
    cover_image_url: null,
    target_amount: 150_000_000,
    collected_amount: 25_000_000,
    donor_count: 89,
    impact_metrics: [
      { label: "Santri Penerima Manfaat", value: "500+ Anak" },
      { label: "Mitra Edukasi", value: "Rumah Sains Indonesia" },
      { label: "Fokus", value: "Sains & Tahfidz" },
    ],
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
    description:
      "Menyalurkan mushaf Al-Quran layak baca bagi para penghafal Quran, rumah tahfidz, masjid, dan mushola di daerah yang membutuhkan. Setiap huruf yang dibaca mengalirkan pahala jariyah tanpa putus.",
    cover_image_url: null,
    target_amount: 100_000_000,
    collected_amount: 18_297_525,
    donor_count: 140,
    impact_metrics: [
      { label: "Mushaf Tersalurkan", value: "1.200+ Eksemplar" },
      { label: "Rumah Tahfidz", value: "18 Lembaga" },
      { label: "Jangkauan", value: "Jawa & Luar Jawa" },
    ],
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
    description:
      "Mendukung pembangunan, pemeliharaan, dan kelengkapan sarana ibadah di masjid dan mushola agar jamaah dapat beribadah dengan khusyuk, khususnya dalam memakmurkan sholat Subuh berjamaah.",
    cover_image_url: null,
    target_amount: 250_000_000,
    collected_amount: 95_000_000,
    donor_count: 420,
    impact_metrics: [
      { label: "Masjid & Mushola", value: "7 Lokasi" },
      { label: "Jamaah Terlayani", value: "3.000+ Jamaah" },
      { label: "Status", value: "Aktif Berjalan" },
    ],
    is_featured: true,
    is_active: true,
  },
];

const FALLBACK_DONATIONS: PublicDonation[] = [
  {
    id: "demo-1",
    display_name: "Hamba Allah",
    program_slug: "wakaf-masjid",
    program_title: "Wakaf Masjid",
    amount: 50_000,
    donor_prayer: "Semoga menjadi amal jariyah bagi kedua orang tua kami.",
    paid_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: "demo-2",
    display_name: "Ahmad F.",
    program_slug: "wakaf-air",
    program_title: "Wakaf Air",
    amount: 100_000,
    donor_prayer: "Semoga mengalirkan keberkahan air bersih untuk warga desa.",
    paid_at: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
  },
  {
    id: "demo-3",
    display_name: "Siti Rahma",
    program_slug: "wakaf-pendidikan",
    program_title: "Wakaf Pendidikan",
    amount: 25_000,
    donor_prayer: "Bismillah, semoga anak-anak santri dimudahkan menuntut ilmu.",
    paid_at: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
  },
  {
    id: "demo-4",
    display_name: "Hamba Allah",
    program_slug: "wakaf-produktif",
    program_title: "Wakaf Produktif",
    amount: 250_000,
    donor_prayer: null,
    paid_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
  {
    id: "demo-5",
    display_name: "Budi Santoso",
    program_slug: "wakaf-energi",
    program_title: "Wakaf Energi",
    amount: 50_000,
    donor_prayer: "Semoga masjid semakin makmur dengan energi bersih.",
    paid_at: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
  {
    id: "demo-6",
    display_name: "Nurul H.",
    program_slug: "wakaf-quran",
    program_title: "Wakaf Quran",
    amount: 25_000,
    donor_prayer: "Mohon doa agar keluarga senantiasa dalam lindungan Allah SWT.",
    paid_at: new Date(Date.now() - 1000 * 60 * 410).toISOString(),
  },
];

const FALLBACK_ARTICLES: Article[] = [
  {
    id: "art-1",
    slug: "pengadaan-sumur-bor-dan-pompa-air-di-desa-ciambar-sukabumi",
    title: "Pengadaan Sumur Bor dan Pompa Air di Desa Ciambar Sukabumi",
    excerpt:
      "Alhamdulillah, penyaluran Wakaf Air menghadirkan akses air bersih melalui pengadaan sumur bor dan pompa air untuk warga Desa Ciambar, Sukabumi.",
    content_md:
      "Desa Ciambar, Sukabumi, Jawa Barat berada dekat dengan kawasan mata air, namun sebagian warga masih menghadapi kendala akses air bersih saat musim kemarau.\n\nMelalui dana Wakaf Air yang dihimpun oleh Nazhir Wakaf Yayasan BIMAN bersama para wakif Wakaf Subuh, telah direalisasikan pengadaan sumur bor dan pompa air untuk memenuhi kebutuhan ibadah dan sehari-hari masyarakat setempat.\n\nJazakumullahu khairan kepada seluruh wakif. Semoga setiap tetes air yang dimanfaatkan menjadi aliran pahala jariyah yang tak terputus.",
    cover_image_url: null,
    category: "Wakaf Air",
    status: "published",
    published_at: "2025-11-15T06:00:00Z",
  },
  {
    id: "art-2",
    slug: "pembangunan-plts-di-yayasan-al-hidayah-condet",
    title: "Pembangunan PLTS di Yayasan Al Hidayah Condet",
    excerpt:
      "Optimalisasi Wakaf Energi melalui instalasi Pembangkit Listrik Tenaga Surya (PLTS) untuk mendukung aktivitas dakwah dan santri tahfidz Al-Quran.",
    content_md:
      "Masjid dan Yayasan Al Hidayah di kawasan Condet, Jakarta Timur aktif membina santri tahfidz Al-Quran serta berbagai kegiatan dakwah masyarakat.\n\nDengan dukungan Wakaf Energi dari para wakif Wakaf Subuh, instalasi PLTS membantu efisiensi biaya listrik bulanan sehingga lebih banyak anggaran operasional dapat dialokasikan untuk pembinaan santri.",
    cover_image_url: null,
    category: "Wakaf Energi",
    status: "published",
    published_at: "2025-09-20T06:00:00Z",
  },
  {
    id: "art-3",
    slug: "optimasi-wakaf-produktif-untuk-mitra-umkm",
    title: "Optimasi Wakaf Produktif untuk Pemberdayaan Mitra UMKM",
    excerpt:
      "Nazhir Wakaf Yayasan BIMAN menyalurkan pembiayaan berbasis syariah bagi UMKM mitra untuk menjaga keberlanjutan pokok wakaf dan manfaat sosial.",
    content_md:
      "Wakaf Produktif merupakan salah satu pilar utama pengelolaan Nazhir Wakaf BIMAN Foundation. Melalui skema pembiayaan syariah yang terukur, pokok wakaf tetap terjaga sementara surplus hasil usaha disalurkan kepada para penerima manfaat (mauquf 'alaih).",
    cover_image_url: null,
    category: "Wakaf Produktif",
    status: "published",
    published_at: "2025-08-05T06:00:00Z",
  },
];

const FALLBACK_REPORTS: AnnualReport[] = [
  {
    id: "rep-2025",
    report_year: 2025,
    title: "Laporan Akhir Tahun Nazhir Wakaf BIMAN Foundation 2025",
    description:
      "Ringkasan lengkap penghimpunan wakaf uang, pengelolaan aset wakaf produktif, serta penyaluran manfaat sosial sepanjang tahun 2025.",
    pdf_url:
      "https://wakafsubuh.com/wp-content/uploads/2026/06/Laporan-Akhir-Tahun-Nazhir-Wakaf-BIMAN-Foundation-2025.pdf",
    cover_image_url: null,
    published_at: "2026-06-20T08:00:00Z",
  },
];

const fetchActiveProgramsCached = unstable_cache(
  async (): Promise<Program[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return FALLBACK_PROGRAMS;

    const { data, error } = await supabase
      .from("programs")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return FALLBACK_PROGRAMS;
    return data as Program[];
  },
  ["public-active-programs"],
  { revalidate: 60, tags: ["programs"] },
);

export async function getActivePrograms(): Promise<Program[]> {
  return fetchActiveProgramsCached();
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const programs = await getActivePrograms();
  return programs.find((p) => p.slug === slug) ?? null;
}

const fetchWakafStatsCached = unstable_cache(
  async (): Promise<WakafStats> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) {
      return { total_collected: 294_797_525, total_donations: 1264 };
    }

    const { data, error } = await supabase
      .from("public_wakaf_stats")
      .select("total_collected, total_donations")
      .single();

    if (error || !data) {
      return { total_collected: 294_797_525, total_donations: 1264 };
    }
    return data as WakafStats;
  },
  ["public-wakaf-stats"],
  { revalidate: 60, tags: ["donations"] },
);

export async function getWakafStats(): Promise<WakafStats> {
  return fetchWakafStatsCached();
}

const fetchRecentDonationsCached = unstable_cache(
  async (limit: number): Promise<PublicDonation[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return FALLBACK_DONATIONS.slice(0, limit);

    const { data, error } = await supabase
      .from("public_recent_donations")
      .select("id, display_name, program_slug, program_title, amount, donor_prayer, paid_at")
      .limit(limit);

    if (error || !data || data.length === 0) return FALLBACK_DONATIONS.slice(0, limit);
    return data as PublicDonation[];
  },
  ["public-recent-donations"],
  { revalidate: 60, tags: ["donations"] },
);

export async function getRecentPublicDonations(limit = 9): Promise<PublicDonation[]> {
  return fetchRecentDonationsCached(limit);
}

const fetchPublishedArticlesCached = unstable_cache(
  async (limit: number): Promise<Article[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return FALLBACK_ARTICLES.slice(0, limit);

    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) return FALLBACK_ARTICLES.slice(0, limit);
    return data as Article[];
  },
  ["public-published-articles"],
  { revalidate: 60, tags: ["articles"] },
);

export async function getPublishedArticles(limit = 12): Promise<Article[]> {
  return fetchPublishedArticlesCached(limit);
}

const fetchArticleBySlugCached = unstable_cache(
  async (slug: string): Promise<Article | null> => {
    const supabase = createPublicSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (data) return data as Article;
    }
    return FALLBACK_ARTICLES.find((a) => a.slug === slug) ?? null;
  },
  ["public-article-by-slug"],
  { revalidate: 60, tags: ["articles"] },
);

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return fetchArticleBySlugCached(slug);
}

const fetchAnnualReportsCached = unstable_cache(
  async (): Promise<AnnualReport[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return FALLBACK_REPORTS;

    const { data, error } = await supabase
      .from("annual_reports")
      .select("*")
      .eq("is_published", true)
      .order("report_year", { ascending: false });

    if (error || !data || data.length === 0) return FALLBACK_REPORTS;
    return data as AnnualReport[];
  },
  ["public-annual-reports"],
  { revalidate: 60, tags: ["reports"] },
);

export async function getAnnualReports(): Promise<AnnualReport[]> {
  return fetchAnnualReportsCached();
}
