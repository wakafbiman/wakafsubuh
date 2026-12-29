import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=630153600; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://*.midtrans.com https://*.veritrans.co.id https://snap-assets.al-pc-id-b.cdn.gtflabs.io https://pay.google.com https://js-agent.newrelic.com https://bam.nr-data.net",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data: https:",
      "connect-src 'self' https://*.supabase.co https://*.midtrans.com https://*.veritrans.co.id https://snap-assets.al-pc-id-b.cdn.gtflabs.io https://pay.google.com https://bam.nr-data.net",
      "frame-src 'self' https:",
      "frame-ancestors 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "wakafsubuh.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      // Preserve legacy WordPress URLs with clean 301 redirects
      { source: "/program-kami", destination: "/program", permanent: true },
      { source: "/program-kami/", destination: "/program", permanent: true },
      { source: "/contact", destination: "/hubungi-kami", permanent: true },
      { source: "/contact/", destination: "/hubungi-kami", permanent: true },
      { source: "/contact-info", destination: "/hubungi-kami", permanent: true },
      { source: "/sample-page", destination: "/", permanent: true },
      { source: "/pricing-options", destination: "/program", permanent: true },
      { source: "/case-studies", destination: "/kabar", permanent: true },
      { source: "/intact-agency-awards", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
