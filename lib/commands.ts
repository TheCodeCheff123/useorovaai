/** Demo parser for the command console. Sample figures only; nothing leaves the page. */

export type CommandResult = {
  title: string;
  tag: string;
  rows: [string, string][];
  action?: string;
  done?: [string, string];
};

const PRICE: Record<string, number> = { SOL: 150, USDC: 1, USDT: 1, JUP: 0.5, BONK: 0.00002 };

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 2 });
const cap = (s: string) => s.replace(/^\w/, (c) => c.toUpperCase());
const tok = (t: string) => t.toUpperCase();

export const SUGGESTIONS = [
  "Send 2 SOL to Alex",
  "Swap 5 SOL for USDC",
  "What's my balance?",
  "How is the market today?",
];

export function parseCommand(raw: string): CommandResult | null {
  const s = raw
    .trim()
    .replace(/^(hey\s+)?(orova|solana)[,\s]+/i, "")
    .replace(/[.?!]+$/, "");
  let m: RegExpMatchArray | null;

  if ((m = s.match(/^(?:please\s+)?(?:send|pay|transfer)\s+(\d*\.?\d+)\s*([a-z]+)\s+to\s+(.+)$/i))) {
    const [, n, t, to] = m;
    if (+n <= 0) return null;
    const who = cap(to.trim());
    const amount = `${fmt(+n)} ${tok(t)}`;
    return {
      title: `Send ${amount}`,
      tag: "Looks safe",
      rows: [["To", who], ["Amount", amount], ["Network", "Solana"], ["Network fee", "0.000005 SOL"]],
      action: "Approve and send",
      done: ["Sent", `${who} has your ${amount}.`],
    };
  }

  let a: string | undefined, b: string | undefined, n: string | undefined;
  if ((m = s.match(/^(?:swap|trade|convert|sell)\s+(\d*\.?\d+)\s*([a-z]+)\s+(?:for|to|into)\s+([a-z]+)$/i))) [, n, a, b] = m;
  else if ((m = s.match(/^buy\s+(\d*\.?\d+)\s*([a-z]+)\s+(?:of|in)\s+([a-z]+)$/i))) [, n, a, b] = m;
  if (a && b && n && PRICE[tok(a)] && PRICE[tok(b)] && +n > 0) {
    const out = `${fmt((+n * PRICE[tok(a)]) / PRICE[tok(b)])} ${tok(b)}`;
    return {
      title: `Swap ${tok(a)} for ${tok(b)}`,
      tag: "Looks safe",
      rows: [["You pay", `${fmt(+n)} ${tok(a)}`], ["You get", `about ${out}`], ["Network", "Solana"], ["Network fee", "0.000005 SOL"]],
      action: "Approve swap",
      done: ["Swapped", `About ${out} is in your wallet.`],
    };
  }

  if (/balance|history|how much|portfolio/i.test(s))
    return { title: "Your balance", tag: "Up to date", rows: [["SOL", "12.4"], ["USDC", "860.00"], ["JUP", "240"], ["Last activity", "Sent 2 SOL to Alex"]] };
  if (/market|price|moved|insight/i.test(s))
    return { title: "Market today", tag: "Sample data", rows: [["SOL", "up 2.1%"], ["JUP", "up 0.8%"], ["BONK", "down 1.4%"], ["In short", "A calm day, led by SOL"]] };
  if (/nft|collect/i.test(s))
    return { title: "Your NFTs", tag: "Up to date", rows: [["Collections", "3"], ["Items", "11"], ["Newest", "Neon Rider #204"]] };
  if (/chain|network/i.test(s))
    return { title: "Your chains", tag: "Connected", rows: [["Solana", "12.4 SOL"], ["Ethereum", "0.35 ETH"]] };
  return null;
}
