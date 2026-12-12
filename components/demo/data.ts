/* Sample data for the Orova demo. Nothing here is a real person, account or wallet. */

export const SOL_PRICE = 150;
export const SEND_FEE = 0.01;
export const DEFAULT_PIN = "1234";

export type Contact = { id: string; name: string; handle: string; initials: string };

export const CONTACTS: Contact[] = [
  { id: "ada-obi", name: "Ada Obi", handle: "@adaobi", initials: "AO" },
  { id: "ada-bello", name: "Ada Bello", handle: "@adabello", initials: "AB" },
  { id: "tunde", name: "Tunde Cole", handle: "@tunde", initials: "TC" },
  { id: "nkechi", name: "Nkechi Eze", handle: "@nkechi", initials: "NE" },
  { id: "kola", name: "Kola Stores", handle: "@kolastores", initials: "KS" },
];

/** What a payment, swap or partner purchase does once it is approved with the PIN. */
export type Tx = {
  kind: "send" | "swap" | "topup" | "spend";
  /** Dollars that leave (send, swap, spend) or arrive (topup). */
  usd: number;
  /** Solana received by a swap. */
  sol?: number;
  to?: string;
  /** Card title, e.g. "Send", "Swap", "Airtime". */
  label: string;
  /** Extra rows shown on the review card. */
  rows?: [string, string][];
  fee?: number;
  /** Activity entry title, e.g. "To Tunde Cole". */
  activity: string;
  /** Success sheet text. */
  done: { title: string; body: string };
};

export type Activity = {
  id: string;
  title: string;
  when: string;
  dir: "in" | "out" | "swap";
  value: string;
  positive?: boolean;
  detail: [string, string][];
};

export const START_ACTIVITY: Activity[] = [
  {
    id: "a1",
    title: "From Tunde Cole",
    when: "Yesterday",
    dir: "in",
    value: "+$40.00",
    positive: true,
    detail: [["From", "Tunde Cole"], ["Note", "For the suya 🔥"], ["Status", "Received"]],
  },
  {
    id: "a2",
    title: "Bought Solana",
    when: "9 Dec",
    dir: "swap",
    value: "0.20 SOL",
    detail: [["You gave", "$30.00"], ["You got", "0.20 SOL"], ["Fee", "$0.01"], ["Status", "Complete"]],
  },
  {
    id: "a3",
    title: "To Kola Stores",
    when: "8 Dec",
    dir: "out",
    value: "−$12.50",
    detail: [["To", "Kola Stores"], ["Fee", "$0.01"], ["Status", "Sent"]],
  },
];

export const RECOVERY_WORDS = [
  "orbit", "maple", "violet", "harbor", "silent", "pepper",
  "canvas", "lunar", "ember", "tide", "willow", "quartz",
];

export type Partner = {
  id: string;
  name: string;
  tagline: string;
  card: string;
  about: string;
  category: "Money" | "Bills" | "Food" | "Trading";
  logo: string;
  offersTitle: string;
  offers: { title: string; sub: string; tx?: Tx; opensSwap?: number }[];
};

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const usd = (n: number) => Math.round((n / 1600) * 100) / 100;

function spend(label: string, title: string, ngn: number, rows: [string, string][], done: Tx["done"]): Tx {
  return { kind: "spend", usd: usd(ngn), label, rows: [...rows, ["In naira", naira(ngn)]], fee: SEND_FEE, activity: title, done };
}

export const PARTNERS: Partner[] = [
  {
    id: "paj",
    name: "PAJ Cash",
    tagline: "Naira in and out",
    card: "Naira in and out of your wallet",
    about: "Buy dollars from your bank, or send them back to it. Rate today: ₦1,600 = $1.",
    category: "Money",
    logo: "/demo/logos/paj-cash.png",
    offersTitle: "Choose an amount",
    offers: [
      {
        title: "Buy $20 with naira",
        sub: "₦32,000 by bank transfer",
        tx: { kind: "topup", usd: 20, label: "Buy with naira", rows: [["You pay", "₦32,000"], ["From", "GTBank ••4821"]], activity: "Bought with naira", done: { title: "Naira received", body: "$20.00 is in your wallet." } },
      },
      {
        title: "Buy $50 with naira",
        sub: "₦80,000 by bank transfer",
        tx: { kind: "topup", usd: 50, label: "Buy with naira", rows: [["You pay", "₦80,000"], ["From", "GTBank ••4821"]], activity: "Bought with naira", done: { title: "Naira received", body: "$50.00 is in your wallet." } },
      },
      {
        title: "Cash out $10",
        sub: "₦16,000 to GTBank ••4821",
        tx: { kind: "spend", usd: 10, label: "Cash out", rows: [["You get", "₦16,000"], ["To", "GTBank ••4821"]], fee: SEND_FEE, activity: "Cash out to bank", done: { title: "Cash sent", body: "₦16,000 is on its way to your bank." } },
      },
    ],
  },
  {
    id: "airbills",
    name: "Airbills",
    tagline: "Airtime and bills",
    card: "Airtime, data, power and TV",
    about: "Top up any Nigerian number and pay your bills in seconds.",
    category: "Bills",
    logo: "/demo/logos/airbills.png",
    offersTitle: "Pay for",
    offers: [
      { title: "Airtime ₦1,000", sub: "MTN · 0803 ••• 2211", tx: spend("Airtime", "Airtime · MTN", 1000, [["Number", "0803 ••• 2211"]], { title: "Bill paid", body: "₦1,000 airtime is on 0803 ••• 2211." }) },
      { title: "Data 2GB, 30 days", sub: "MTN · ₦2,000", tx: spend("Data", "Data · MTN 2GB", 2000, [["Number", "0803 ••• 2211"]], { title: "Bill paid", body: "2GB data is on 0803 ••• 2211." }) },
      { title: "Electricity ₦5,000", sub: "Ikeja Electric · meter ••7730", tx: spend("Electricity", "Ikeja Electric", 5000, [["Meter", "••7730"]], { title: "Bill paid", body: "Your token: 4821 0937 5521 0184 3367" }) },
      { title: "TV · DStv Compact", sub: "Smartcard ••9102 · ₦15,700", tx: spend("TV", "DStv Compact", 15700, [["Smartcard", "••9102"]], { title: "Bill paid", body: "DStv Compact is renewed for a month." }) },
    ],
  },
  {
    id: "chowdeck",
    name: "Chowdeck",
    tagline: "Order food",
    card: "Order food and pay with Orova",
    about: "Food from places near you, delivered in about 30 minutes.",
    category: "Food",
    logo: "/demo/logos/chowdeck.png",
    offersTitle: "Popular near you",
    offers: [
      { title: "Jollof rice and chicken", sub: "Mama Put Kitchen · ₦4,500", tx: spend("Food order", "Chowdeck order", 4500, [["Item", "Jollof rice and chicken"]], { title: "Order placed", body: "Your food arrives in about 30 minutes." }) },
      { title: "Beef burger", sub: "Burger Hub · ₦6,200", tx: spend("Food order", "Chowdeck order", 6200, [["Item", "Beef burger"]], { title: "Order placed", body: "Your food arrives in about 25 minutes." }) },
      { title: "Fruit bowl", sub: "Fresh Bowl · ₦2,800", tx: spend("Food order", "Chowdeck order", 2800, [["Item", "Fruit bowl"]], { title: "Order placed", body: "Your food arrives in about 20 minutes." }) },
    ],
  },
  {
    id: "jupiter",
    name: "Jupiter",
    tagline: "Swap tokens",
    card: "Swap tokens at a good price",
    about: "Jupiter finds the best price across Solana when you swap.",
    category: "Trading",
    logo: "/demo/logos/jupiter.png",
    offersTitle: "Quick swaps",
    offers: [
      { title: "Swap $10 to Solana", sub: "About 0.0667 SOL", opensSwap: 10 },
      { title: "Swap $50 to Solana", sub: "About 0.3333 SOL", opensSwap: 50 },
    ],
  },
];

export const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const solFmt = (n: number) => `${(Math.round(n * 10000) / 10000).toFixed(4).replace(/0{1,2}$/, "")} SOL`;

export function sendTx(c: Contact, amount: number): Tx {
  return {
    kind: "send",
    usd: amount,
    to: c.name,
    label: "Send",
    rows: [["To", c.name]],
    fee: SEND_FEE,
    activity: `To ${c.name}`,
    done: { title: "Payment sent", body: "You’ll find it in Activity." },
  };
}

export function swapTx(amount: number): Tx {
  const sol = amount / SOL_PRICE;
  return {
    kind: "swap",
    usd: amount,
    sol,
    label: "Swap",
    rows: [["You get about", solFmt(sol)]],
    fee: SEND_FEE,
    activity: "Bought Solana",
    done: { title: "Swap complete", body: `${solFmt(sol)} is in your wallet.` },
  };
}

/* ---------- The assistant: a small rule-based reader for typed or spoken commands ---------- */

export type Reply =
  | { type: "text"; text: string }
  | { type: "tx"; text: string; tx: Tx }
  | { type: "choose"; text: string; amount: number; options: Contact[] };

export function interpret(input: string, dollars: number, sol: number): Reply {
  const t = input.toLowerCase().replace(/[“”"?!.]/g, " ").replace(/\s+/g, " ").trim();
  const num = "\\$?\\s?(\\d+(?:\\.\\d{1,2})?)\\s*(?:dollars?|usd)?";

  const send = t.match(new RegExp(`(?:send|pay|transfer|give)\\s+${num}\\s+to\\s+([a-z@ ]+)`)) ||
    t.match(new RegExp(`(?:send|pay|transfer|give)\\s+([a-z@ ]+?)\\s+${num}$`));
  if (send) {
    const [amountStr, who] = /^\d/.test(send[1]) ? [send[1], send[2]] : [send[2], send[1]];
    const amount = parseFloat(amountStr);
    const name = who.trim().replace(/^@/, "");
    const matches = CONTACTS.filter((c) => {
      const full = c.name.toLowerCase();
      return full === name || full.split(" ")[0] === name || c.handle.slice(1) === name.replace(/\s/g, "");
    });
    if (!amount) return { type: "text", text: "How much should I send?" };
    if (matches.length === 0)
      return { type: "text", text: `I can’t find “${who.trim()}” in your people. Try Ada, Tunde, Nkechi or Kola.` };
    if (amount + SEND_FEE > dollars)
      return { type: "text", text: `You have ${money(dollars)} in dollars, so I can’t send ${money(amount)}. Add money first?` };
    if (matches.length > 1)
      return { type: "choose", text: `You have two people called ${cap(name)}. Which one?`, amount, options: matches };
    const c = matches[0];
    return { type: "tx", text: `You want to send ${money(amount)} to ${c.name}. Is that right?`, tx: sendTx(c, amount) };
  }

  const swap = t.match(new RegExp(`(?:swap|convert|change|buy)\\s+${num}\\s*(?:worth\\s+)?(?:of\\s+)?(?:to|for|into|in)?\\s*(?:sol|solana)`));
  if (swap) {
    const amount = parseFloat(swap[1]);
    if (amount + SEND_FEE > dollars)
      return { type: "text", text: `You have ${money(dollars)} in dollars, so that swap won’t fit. Try a smaller amount.` };
    return { type: "tx", text: `You want to swap ${money(amount)} to Solana. You’ll get about ${solFmt(amount / SOL_PRICE)}.`, tx: swapTx(amount) };
  }

  if (/balance|how much|what do i have|my money/.test(t))
    return {
      type: "text",
      text: `You have ${money(dollars + sol * SOL_PRICE)} in total: ${money(dollars)} in dollars and ${solFmt(sol)} (about ${money(sol * SOL_PRICE)}).`,
    };
  if (/what(?:'s| is)? solana|about solana|^solana$/.test(t))
    return {
      type: "text",
      text: `Solana is a fast blockchain where payments land in about a second and cost less than a cent. 1 SOL is about ${money(SOL_PRICE)} today.`,
    };
  if (/help|what can you do|how does this work/.test(t))
    return { type: "text", text: "I can send money, swap to Solana and tell you your balance. Try “Send $5 to Tunde” or “Swap $20 to Solana”." };
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t))
    return { type: "text", text: "Hi! What would you like to do? You can say “Send $5 to Ada”." };
  if (/^(thanks|thank you|nice|great|cool)/.test(t)) return { type: "text", text: "Anytime." };

  return { type: "text", text: "I didn’t catch that. I can send, swap and check your balance. Try “Send $5 to Tunde”." };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const SUGGESTIONS = ["Send $5 to Tunde", "Swap $20 to Solana", "What is Solana?", "How much do I have?", "Send $2 to Ada"];
