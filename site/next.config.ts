import type { NextConfig } from "next";

// Fully static export: every page is prerendered HTML in out/ (served by Cloudflare Workers static assets).
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // With a root layout per language, global-not-found.tsx is the documented place for the 404 page. Still experimental in Next.js 16.
  experimental: { globalNotFound: true },
};

export default config;
