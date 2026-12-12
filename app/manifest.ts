import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Orova | AI voice wallet for Solana",
    short_name: "Orova",
    description: "An AI wallet for Solana that listens and acts.",
    start_url: "/",
    display: "standalone",
    background_color: "#06020f",
    theme_color: "#06020f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
