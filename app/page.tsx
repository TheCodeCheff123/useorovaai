/* eslint-disable @next/next/no-img-element */
import CommandConsole from "@/components/CommandConsole";
import ContactForm from "@/components/ContactForm";
import Faq from "@/components/Faq";
import FeatureCards from "@/components/FeatureCards";
import { HeroCopy, HeroItem, HeroOrbStage, PartnersIntro } from "@/components/HeroIntro";
import HeroOrb from "@/components/HeroOrb";
import { Item, MotionHead, Reveal, ScrollProgress, SplitTitle, Stagger, popIn } from "@/components/motion";
import Nav from "@/components/Nav";
import TalkingOrb from "@/components/TalkingOrb";
import { AccessList, LocalCommands, TransactionHub, VoiceFlow } from "@/components/Showcase";
import { Button, Icon, Logo } from "@/components/ui";
import { HoldToUnlock, MarketChart, Permissions } from "@/components/Widgets";
import { DEMO_PATH, DISCORD_URL, DOWNLOAD_PATH } from "@/lib/site";

const PARTNERS = [
  { name: "Solana Foundation", file: "solana-foundation", w: 159.25 },
  { name: "Superteam", file: "superteam", w: 32.5 },
  { name: "Crossmint", file: "crossmint", w: 139.75 },
  { name: "Jupiter", file: "jupiter", w: 83.2 },
  { name: "Paj Cash", file: "paj-cash", w: 26.65 },
  { name: "Airbills", file: "airbills", w: 85.8 },
];

const PHASES = [
  { title: "MVP launch", body: "A simple, intuitive start.", items: ["Voice commands for transactions", "Token swaps", "Secure, efficient blockchain integration"] },
  { title: "AI expansion", body: "A sharper ear and a better memory for how you work.", items: ["Improved voice recognition with fewer errors", "Multi-language support", "Personalization for your habits"] },
  { title: "DeFi integration", body: "Decentralized finance through voice commands.", items: ["Staking, lending and yield farming", "Advanced analytics", "Real-time insights for power users"] },
  { title: "Ecosystem growth", body: "More people, more partners, more to ask for.", items: ["Campaigns to welcome a wider user base", "Features shaped by user feedback", "Deeper Solana partnerships"] },
];

const FAQS: [string, string][] = [
  ["What's Orova?", "Orova is an AI-driven voice assistant designed to enhance transactions on the Solana blockchain through hands-free interactions. It simplifies decentralized finance (DeFi) by letting you perform transactions, analyze portfolios and receive real-time market insights using voice commands."],
  ["How does Orova work?", "Orova combines Progressive Web App (PWA) technology with advanced natural language processing (NLP). You can issue voice commands to swap tokens, schedule transactions and receive personalized financial recommendations."],
  ["What technology powers Orova?", "Orova is built on the Solana blockchain, which provides ultra-fast and low-cost transactions. It uses state-of-the-art NLP for voice recognition and end-to-end encryption to protect your data and transactions."],
  ["How does Orova enhance user experience in DeFi?", "Orova makes complex DeFi operations simpler, so you can use staking, lending and yield farming through intuitive voice commands. That opens up financial tools to people without a technical background."],
];

const FOOTER = [
  { title: "Product", links: [["Get app", DOWNLOAD_PATH], ["Try the demo", DEMO_PATH], ["Features", "#learn"], ["Security", "#security"], ["Roadmap", "#roadmap"]] },
  { title: "Community", links: [["X (formerly Twitter)", "https://x.com/useOrova"], ["Telegram", "https://t.me/+mT-FJs0poLc5OTBl"], ["Discord", DISCORD_URL]] },
  { title: "Company", links: [["Contact", "#build"], ["Terms of Service", "/terms-of-service"], ["Privacy Policy", "/privacy-policy"]] },
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ScrollProgress />
      <Nav />

      <main id="main">
        {/* Hero */}
        <section className="hero" id="top">
          <div className="hero-content wrap">
            <HeroCopy>
              <HeroItem>
                <p>
                  Orova is an AI wallet for Solana that listens and acts. Say who to pay and how much, and it checks the
                  transaction before it sends.
                </p>
              </HeroItem>
              <HeroItem>
                <div className="row">
                  <Button href={DOWNLOAD_PATH} arrow>
                    Get our app
                  </Button>
                  <Button href="#explore" variant="secondary">
                    Try a command
                  </Button>
                </div>
              </HeroItem>
            </HeroCopy>
            <HeroOrbStage>
              <HeroOrb />
            </HeroOrbStage>
          </div>
          <PartnersIntro>
            <div className="marquee">
              {Array.from({ length: 4 }, (_, copy) => (
                <ul key={copy} aria-hidden={copy > 0}>
                  {PARTNERS.map((p) => (
                    <li key={p.file}>
                      <img src={`/logos/${p.file}.png`} alt={copy ? "" : p.name} width={p.w} height={26} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </PartnersIntro>
        </section>

        {/* Explore */}
        <section className="section wrap" id="explore">
          <MotionHead center title="Say it and it's sent" accent="sent" intro="Type a command, pick one, or use your microphone." />
          <Reveal
            variants={{
              hidden: { opacity: 0, y: 80, scale: 0.92, rotateX: 18 },
              show: { opacity: 1, y: 0, scale: 1, rotateX: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
            }}
            style={{ transformPerspective: 1200 }}
          >
            <CommandConsole />
          </Reveal>
          <Reveal delay={0.4}>
            <p className="demo-note">This is a demo with sample figures. No funds move.</p>
          </Reveal>
        </section>

        {/* Learn */}
        <section className="section section-tight wrap" id="learn">
          <MotionHead center title={"One wallet for\neverything you hold"} intro="Pick a card to try it in the demo." />
          <FeatureCards />
        </section>

        {/* AI */}
        <section className="section band wrap">
          <MotionHead soft title="It thinks before it spends" intro="Orova's AI reads each transaction, watches the market and stays inside the limits you set." />
          <Stagger className="bento" gap={0.12}>
            <Item as="article" variants={popIn} className="card cell cell-wide">
              <header>
                <h3>Checks every transaction</h3>
                <p>The AI analyzes what you asked for before anything executes.</p>
              </header>
              <div className="visual">
                <TransactionHub />
              </div>
            </Item>
            <Item as="article" variants={popIn} className="card cell">
              <header>
                <h3>Market insights on request</h3>
                <p>Start with “Orova” and ask what&apos;s moving.</p>
              </header>
              <div className="visual">
                <MarketChart />
              </div>
            </Item>
            <Item as="article" variants={popIn} className="card cell">
              <header>
                <h3>You set the limits</h3>
                <p>Choose what the AI may do on your behalf.</p>
              </header>
              <div className="visual">
                <Permissions />
              </div>
            </Item>
            <Item as="article" variants={popIn} className="card cell cell-wide">
              <header>
                <h3>From your voice to the chain</h3>
                <p>Built for Solana&apos;s fast, secure network.</p>
              </header>
              <div className="visual">
                <VoiceFlow />
              </div>
            </Item>
          </Stagger>
        </section>

        {/* Security */}
        <section className="section wrap" id="security">
          <MotionHead center title="Your security is our priority" intro="Your keys and your voice both stay with you." />
          <Stagger className="grid3" gap={0.15}>
            <Item as="article" variants={popIn} className="card sec-card">
              <div className="sec-visual">
                <AccessList />
              </div>
              <header>
                <h3>Non-custodial storage</h3>
                <p>You have full control of your private keys.</p>
              </header>
            </Item>
            <Item as="article" variants={popIn} className="card sec-card">
              <div className="sec-visual">
                <HoldToUnlock />
              </div>
              <header>
                <h3>Biometric and passcode protection</h3>
                <p>Multi-layer security for peace of mind.</p>
              </header>
            </Item>
            <Item as="article" variants={popIn} className="card sec-card">
              <div className="sec-visual">
                <LocalCommands />
              </div>
              <header>
                <h3>Privacy-first voice technology</h3>
                <p>Your commands are saved locally for maximum security.</p>
              </header>
            </Item>
          </Stagger>
        </section>

        {/* Roadmap */}
        <section className="section section-tight wrap" id="roadmap">
          <MotionHead center title="Roadmap" intro="Four phases, from first voice command to a full ecosystem." />
          <Stagger as="ol" className="roadmap" gap={0.14}>
            {PHASES.map((p, i) => (
              <Item as="li" key={p.title} variants={popIn} className={`card phase${i === 0 ? " phase-now" : ""}`}>
                <small>
                  Phase {i + 1}
                  {i === 0 && <span className="live-dot" aria-label="current phase" />}
                </small>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <Stagger as="ul" gap={0.1} delay={0.35 + i * 0.12}>
                  {p.items.map((it) => (
                    <Item as="li" key={it} variants={{ hidden: { opacity: 0, x: -14 }, show: { opacity: 1, x: 0, transition: { duration: 0.5 } } }}>
                      <Icon name="check" size={18} />
                      {it}
                    </Item>
                  ))}
                </Stagger>
              </Item>
            ))}
          </Stagger>
        </section>

        {/* Developers */}
        <section className="section band wrap" id="build">
          <div className="build">
            <div className="build-contact">
              <MotionHead
                soft
                title="Build with Orova"
                intro="Integrate your Web3 solution and go voice-first. Book a call to explore how your product can live inside Orova's assistant."
              />
              <Reveal delay={0.2}>
                <ContactForm />
              </Reveal>
            </div>
            <Reveal
              className="pitch"
              variants={{
                hidden: { opacity: 0, x: 80, rotate: 4 },
                show: { opacity: 1, x: 0, rotate: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              <Logo large />
              <TalkingOrb src="/orb-app.svg" />
              <p>Join the developers bringing voice to their dApps, and reach users in a new way.</p>
            </Reveal>
          </div>
        </section>

        {/* Support */}
        <section className="section wrap" id="support">
          <div className="faq">
            <div className="faq-head">
              <SplitTitle text={"Find your\nanswers here"} />
              <Reveal delay={0.25}>
                <p>Can&apos;t see your question? Ask in our Discord community.</p>
              </Reveal>
              <Reveal delay={0.35}>
                <Button href={DISCORD_URL} variant="secondary">
                  Join Discord community
                </Button>
              </Reveal>
            </div>
            <Faq items={FAQS} />
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <div className="closing">
          <SplitTitle text="Try Orova today" />
          <Reveal delay={0.3} variants={popIn} className="closing-actions">
            <Button href={DEMO_PATH} variant="secondary">
              Try demo now
            </Button>
            <Button href={DOWNLOAD_PATH} arrow>
              Get our app
            </Button>
          </Reveal>
        </div>
        <Stagger className="footer-cols" gap={0.08}>
          <Item className="footer-about">
            <a href="#top" aria-label="Orova home">
              <Logo />
            </a>
            <p>The AI-powered voice wallet for smarter transactions on Solana.</p>
          </Item>
          {FOOTER.map((col) => (
            <Item key={col.title}>
              <h3>{col.title}</h3>
              <ul>
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </Item>
          ))}
        </Stagger>
        <p className="legal">© 2026 Orova</p>
      </footer>
    </>
  );
}
