import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export for Cloudflare Pages: `npm run build` writes the site to `out/`.
  output: "export",
  // Pages has no Next.js image server, so images are served as-is.
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default nextConfig;
