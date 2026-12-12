import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { MotionProvider } from "@/components/motion";
import "./globals.css";
import "./motion.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Orova | AI voice wallet for Solana",
  description:
    "Orova is an AI voice wallet for Solana. Send, swap and track crypto by saying it, and it checks every transaction before it sends.",
  openGraph: {
    title: "Orova | AI voice wallet for Solana",
    description: "Send, swap and track crypto on Solana by saying it.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06020f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
