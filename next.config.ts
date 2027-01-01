import type { NextConfig } from "next";

// Security headers for every response. The site loads nothing from other origins
// (fonts are self-hosted by next/font, images and video are local, Vercel Analytics is
// served from this domain), so the Content-Security-Policy can stay strict. Next.js
// injects small inline scripts/styles, hence 'unsafe-inline' there. In development the
// CSP is left out because React's dev tooling needs eval and a websocket.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Lessons that got a new name in the app (scripts/sync-lessons.mjs reports them).
const movedLessons = [
  ["/learn/coding/html/opening-closing-and-self-closing-tags", "/learn/coding/html/opening-closing-and-void-tags"],
  ["/learn/finance/investing-fundamentals/why-investing-beats-just-saving", "/learn/finance/investing-fundamentals/saving-vs-investing"],
  ["/learn/finance/money-basics/choosing-a-tracking-method", "/learn/finance/money-basics/choosing-a-budgeting-method"],
  ["/learn/personal-growth/relationships-and-communication/resist-the-urge-to-one-up", "/learn/personal-growth/relationships-and-communication/don-t-hijack-the-story"],
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return movedLessons.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
