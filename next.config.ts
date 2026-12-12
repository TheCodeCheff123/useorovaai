import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The git root is above this folder, so pin the project root.
  turbopack: { root: __dirname },
};

export default nextConfig;

// Gives `next dev` local versions of the Cloudflare bindings in wrangler.jsonc.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
