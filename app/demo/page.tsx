import type { Metadata } from "next";
import DemoStage from "@/components/demo/DemoStage";
import "./demo.css";

export const metadata: Metadata = {
  title: "Try the Orova demo | AI voice wallet for Solana",
  description:
    "Try a live prototype of the Orova app in your browser. Send, swap and check a sample wallet by typing or tapping. No sign up, no real money.",
};

export default function DemoPage() {
  return <DemoStage />;
}
