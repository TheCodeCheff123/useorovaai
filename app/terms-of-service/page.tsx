import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { LEGAL_EMAIL, LEGAL_UPDATED } from "@/lib/site";
import "../legal.css";

export const metadata: Metadata = {
  title: "Terms of Service | Orova",
  description: "The terms that apply when you use the Orova voice wallet and website.",
};

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

const SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    body: (
      <>
        <p>
          These terms are an agreement between you and Orova (&ldquo;Orova&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;)
          for your use of the Orova mobile apps and this website (together, the &ldquo;Services&rdquo;).
        </p>
        <p>
          By using the Services you agree to these terms and to our <a href="/privacy-policy">Privacy Policy</a>. If you
          don&apos;t agree, please don&apos;t use the Services.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Who can use Orova",
    body: (
      <p>
        You must be at least 13 years old, and old enough to enter into this agreement where you live. You may not use
        the Services if the law where you live forbids it or if you are subject to sanctions. If you use the Services for
        a company or other organization, you confirm that you have the authority to accept these terms for it.
      </p>
    ),
  },
  {
    id: "wallet",
    title: "Your wallet and your keys",
    body: (
      <>
        <div className="lg-note">
          <p>
            <strong>Orova is a non-custodial wallet.</strong> You alone control your private keys and recovery phrase. We
            never have them, so we cannot recover your wallet, restore lost funds or reverse a transaction.
          </p>
        </div>
        <ul>
          <li>Keep your recovery phrase offline and private. Anyone who has it can take your funds.</li>
          <li>Keep your device secure and turn on the biometric or passcode lock.</li>
          <li>If you lose your device and your recovery phrase, your funds cannot be recovered by anyone.</li>
        </ul>
      </>
    ),
  },
  {
    id: "voice-ai",
    title: "Voice commands and the AI",
    body: (
      <>
        <p>
          Orova uses AI to turn what you say into a transaction and to check it before you sign. AI can misunderstand a
          name, an amount or a token, and its checks cannot catch every risk.
        </p>
        <ul>
          <li>
            <strong>You approve every transaction.</strong> Always read the recipient, amount, token and fee on the
            confirmation screen before you approve. Once approved, you are responsible for it.
          </li>
          <li>
            <strong>Permissions you turn on</strong> (for example letting the AI take certain actions for you) apply
            only within the limits you set, and you can turn them off at any time.
          </li>
          <li>
            <strong>Market insights are information, not advice.</strong> Nothing in the Services is financial,
            investment, legal or tax advice. Make your own decisions and get professional advice where you need it.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "transactions",
    title: "Transactions and fees",
    body: (
      <ul>
        <li>Transactions on the Solana blockchain are final and cannot be reversed by us or anyone else.</li>
        <li>
          Network fees go to the Solana network, not to us. Swaps and other features may also include fees from third
          parties or from Orova, which we will show you before you approve.
        </li>
        <li>
          Crypto prices are volatile and you may lose value. Network outages or delays outside our control may affect
          your transactions.
        </li>
      </ul>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>When you use the Services, you agree not to:</p>
        <ul>
          <li>Break any law, including laws on money laundering, terrorist financing, sanctions or fraud.</li>
          <li>Use the Services to harm, scam or deceive anyone.</li>
          <li>Upload or spread malware or try to break into our systems or other users&apos; wallets.</li>
          <li>Use bots, scraping or automation against the Services unless we allow it in writing.</li>
          <li>Copy, reverse engineer or resell the Services except where the law allows it.</li>
          <li>Pretend to be someone else or give false information.</li>
        </ul>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-party services",
    body: (
      <p>
        The Services connect to the Solana network and may connect to third-party apps, tokens, exchanges and data
        providers. We don&apos;t control them and are not responsible for their actions, content, availability or
        policies. Your use of them is at your own risk and under their terms.
      </p>
    ),
  },
  {
    id: "ip",
    title: "Our content and yours",
    body: (
      <>
        <p>
          The Services, including our software, voice and AI models, designs, logos and the Orova name, belong to Orova
          or our licensors. We give you a personal, non-exclusive, non-transferable right to use them as these terms
          allow.
        </p>
        <p>
          If you send us content, such as feedback or messages, you keep ownership of it and give us a worldwide,
          royalty-free licence to use it to run and improve the Services.
        </p>
      </>
    ),
  },
  {
    id: "changes-service",
    title: "Changes and early features",
    body: (
      <p>
        We are building Orova in phases. We may add, change or remove features at any time. Some features may be marked
        as beta or early access; they may be less reliable and may change or stop without notice.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Suspension and ending",
    body: (
      <p>
        You can stop using the Services at any time. We may suspend or end your access to the Services if you break these
        terms or if we must do so by law. Because your wallet is non-custodial, you will always be able to reach your
        funds with your recovery phrase in another compatible wallet.
      </p>
    ),
  },
  {
    id: "warranties",
    title: "No warranties",
    body: (
      <p>
        The Services are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent the law allows, we
        make no promises, express or implied, that the Services will be accurate, reliable, secure, error-free or
        always available, or that the AI will understand every command correctly.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limits on our liability",
    body: (
      <>
        <p>To the fullest extent the law allows, Orova and its team, partners and affiliates will not be liable for:</p>
        <ul>
          <li>Indirect, incidental, special or consequential losses, or lost profits or data.</li>
          <li>Losses from transactions you approved, including those based on a misunderstood command.</li>
          <li>Losses caused by a lost or shared recovery phrase or a compromised device.</li>
          <li>Losses from market changes, blockchain failures or third-party services.</li>
        </ul>
        <p>Nothing in these terms limits liability that cannot be limited under the law.</p>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: (
      <p>
        You agree to cover Orova for any claims, losses and costs (including reasonable legal fees) that come from your
        breaking these terms or the law while using the Services.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of the Federal Republic of Nigeria, and disputes will be resolved in the
        courts of Nigeria, unless the law where you live gives you the right to bring a claim in your local courts.
      </p>
    ),
  },
  {
    id: "updates",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. When we do, we will change the date at the top of this page, and
        for important changes we will let you know in the app or by email. If you keep using the Services after a change,
        you accept the new terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: <p>If you have questions about these terms, email us at {mail}.</p>,
  },
];

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          The rules for using Orova, in plain language. The short version: your keys and your transactions are yours,
          so check every transaction before you approve it.
        </p>
      }
      sections={SECTIONS}
      other={{ label: "Privacy Policy", href: "/privacy-policy" }}
    />
  );
}
