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
      "script-src 'self' 'unsafe-inline' https://app.midtrans.com https://app.sandbox.midtrans.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co https://app.midtrans.com https://app.sandbox.midtrans.com https://api.midtrans.com https://api.sandbox.midtrans.com",
      "frame-src 'self' https://app.midtrans.com https://app.sandbox.midtrans.com",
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
