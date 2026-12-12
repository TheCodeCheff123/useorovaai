import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The git root is above this folder, so pin the project root.
  turbopack: { root: __dirname },
};

export default nextConfig;
