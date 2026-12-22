export const SITE_CONFIG = {
  name: "Wakaf Subuh",
  tagline: "Nazhir Wakaf BIMAN Foundation",
  description:
    "Platform wakaf uang resmi Nazhir Wakaf Yayasan BIMAN. Awali pagi dengan keberkahan wakaf mulai dari Rp10.000 — amanah, mudah, dan transparan.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://wakafsubuh.com",
  organization: {
    legalName: "Nazhir Wakaf Yayasan BIMAN (BIMAN Foundation)",
    bwiRegistrationNote: "Terdaftar Resmi di Badan Wakaf Indonesia (BWI)",
    bwiLicenseNumber: "No. SK BWI: [Isi Nomor SK Nazhir BWI]",
    address:
      "Wakaf Tower, Ruko Graha Depok Mas Blok A No. 17-18, Jl. Arif Rahman Hakim No. 3, Pancoran Mas, Kota Depok, Jawa Barat 16431",
    whatsappUrl: "https://wa.link/bnfz92",
    email: "salam@wakafsubuh.com",
    socials: {
      instagram: "https://instagram.com/wakafsubuhcom",
      youtube: "https://youtube.com/@bimanfoundation",
    },
  },
  donation: {
    minAmount: 10_000,
    presets: [25_000, 50_000, 100_000, 250_000],
  },
  navLinks: [
    { href: "/", label: "Beranda" },
    { href: "/program", label: "Program Wakaf" },
    { href: "/pengingat-subuh", label: "Pengingat Subuh" },
    { href: "/kabar", label: "Kabar Wakaf" },
    { href: "/laporan", label: "Laporan" },
    { href: "/hubungi-kami", label: "Hubungi Kami" },
  ],
} as const;
