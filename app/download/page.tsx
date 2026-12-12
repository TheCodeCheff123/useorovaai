import type { Metadata } from "next";
import DownloadHero from "@/components/DownloadHero";
import "./download.css";

export const metadata: Metadata = {
  title: "Download Orova | AI voice wallet for Solana",
  description: "Get the Orova app on Google Play and the App Store. Send, swap and check your crypto on Solana by saying it.",
};

export default function DownloadPage() {
  return <DownloadHero />;
}
