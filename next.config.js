/** @type {import('next').NextConfig} */

// Security headers sent on every response.
// Scripts/styles need 'unsafe-inline' because Next.js writes small inline scripts and styles; everything else is locked to this site.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

module.exports = {
  poweredByHeader: false,   // do not advertise the framework
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Bulk upload sends an Excel file (max 4 MB, enforced in code) through a server action.
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
    // Next.js 15 stopped remembering visited pages in the browser; this restores 30 s (live pages) / 5 min (cached pages), so clicking around feels instant.
    staleTimes: { dynamic: 30, static: 300 },
  },
  serverExternalPackages: ["nodemailer"],
};
