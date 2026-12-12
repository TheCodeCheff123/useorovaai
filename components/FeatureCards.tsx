"use client";

import { runCommand } from "@/lib/site";
import { Stagger, TiltCard } from "./motion";
import { Icon } from "./ui";

const FEATURES = [
  { icon: "send", title: "Send crypto instantly", text: "Name a person and an amount. Orova handles the address.", cmd: "Send 2 SOL to Alex" },
  { icon: "swap", title: "Swap tokens by voice", text: "Trade one token for another at the command of your voice.", cmd: "Swap 5 SOL for USDC" },
  { icon: "history", title: "Check balance and history", text: "Ask what you have and where it went.", cmd: "What's my balance?" },
  { icon: "coins", title: "Buy and sell assets", text: "Move in and out of digital assets hands-free.", cmd: "Buy 100 USDC of SOL" },
  { icon: "nft", title: "Manage your NFTs", text: "Keep your collection in order and show it off.", cmd: "Show my NFTs" },
  { icon: "chain", title: "Use multiple chains", text: "Reach several chains from one wallet without the hassle.", cmd: "Show all my chains" },
];

export default function FeatureCards() {
  function pick(cmd: string) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("explore")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    setTimeout(() => runCommand(cmd), calm ? 0 : 550);
  }

  return (
    <Stagger className="grid3" gap={0.09}>
      {FEATURES.map((f, i) => (
        <TiltCard key={f.title} as="button" className={`card feature${i === 0 ? " feature-lit" : ""}`} onClick={() => pick(f.cmd)}>
          <span className="tile">
            <Icon name={f.icon} size={20} />
          </span>
          <h3>{f.title}</h3>
          <span className="feature-text">{f.text}</span>
          <span className="feature-cmd">
            “{f.cmd}”
            <Icon name={i === 0 ? "arrow" : "arrow-accent"} size={16} />
          </span>
        </TiltCard>
      ))}
    </Stagger>
  );
}
