import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { LEGAL_EMAIL, LEGAL_UPDATED } from "@/lib/site";
import "../legal.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Orova",
  description: "How Orova collects, uses and protects your information when you use the Orova voice wallet and website.",
};

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

const SECTIONS: LegalSection[] = [
  {
    id: "overview",
    title: "Who we are",
    body: (
      <>
        <p>
          Orova (&ldquo;Orova&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) makes an AI voice wallet for the Solana
          blockchain. This policy explains what information we collect when you use our mobile apps and this website
          (together, the &ldquo;Services&rdquo;), why we collect it, and the choices you have.
        </p>
        <p>By using the Services you agree to this policy. If you don&apos;t agree, please don&apos;t use them.</p>
      </>
    ),
  },
  {
    id: "self-custody",
    title: "What we never hold",
    body: (
      <>
        <div className="lg-note">
          <p>
            <strong>Orova is non-custodial.</strong> Your private keys and recovery phrase are created and stored on your
            device. We never receive them, cannot see them and cannot recover them for you.
          </p>
        </div>
        <p>
          Because we don&apos;t hold your keys, we can&apos;t move your funds, freeze your wallet or reverse a
          transaction.
        </p>
      </>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    body: (
      <>
        <h3>Information you give us</h3>
        <ul>
          <li>
            <strong>Contact details</strong> such as your name, email address and message when you fill in a form on
            this website or email us.
          </li>
          <li>
            <strong>Account details</strong> such as a username or email address if you create a profile in the app.
          </li>
          <li>
            <strong>Support messages</strong> you send us through email, Discord or Telegram.
          </li>
        </ul>
        <h3>Information created when you use the Services</h3>
        <ul>
          <li>
            <strong>Wallet addresses and transactions.</strong> Your public wallet address and the transactions you make
            are recorded on the Solana blockchain, which is public by design. We may read this public data to show your
            balance and history.
          </li>
          <li>
            <strong>Usage data</strong> such as pages visited, features used, time spent and referring links.
          </li>
          <li>
            <strong>Device data</strong> such as device type, operating system, app version, IP address and crash logs.
          </li>
          <li>
            <strong>Cookies and similar technologies</strong> that keep the site working and help us understand how it
            is used. You can control cookies in your browser settings.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "voice",
    title: "Voice commands",
    body: (
      <>
        <p>
          Your voice commands are processed to understand what you want to do, such as who to pay and how much. Your
          command history is saved locally on your device.
        </p>
        <p>
          When you use the microphone in the demo on this website, speech-to-text is handled by your browser&apos;s
          built-in speech recognition. Depending on your browser, the audio may be sent to the browser maker (for
          example Google or Apple) to be transcribed, under their privacy policy. The demo does not send money and we do
          not store those recordings.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use information",
    body: (
      <ul>
        <li>To run the Services, including reading your commands and preparing transactions for you to approve.</li>
        <li>To check transactions for risks before you sign them.</li>
        <li>To answer your questions and partnership requests.</li>
        <li>To keep the Services secure and to prevent fraud and abuse.</li>
        <li>To understand how the Services are used and to improve them.</li>
        <li>To send updates and important notices. You can opt out of marketing messages at any time.</li>
        <li>To meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    id: "share",
    title: "How we share information",
    body: (
      <>
        <p>
          <strong>We do not sell your personal information.</strong> We share it only in these cases:
        </p>
        <ul>
          <li>
            <strong>Service providers</strong> who help us with hosting, analytics, AI processing, blockchain data and
            customer support. They may use the information only to provide their service to us.
          </li>
          <li>
            <strong>The blockchain.</strong> When you approve a transaction, its details are broadcast to the Solana
            network and become public.
          </li>
          <li>
            <strong>Legal reasons</strong>, when the law requires it, or to protect the rights, safety or property of
            Orova, our users or others.
          </li>
          <li>
            <strong>Business changes</strong>, such as a merger, acquisition or sale of assets, in which case this
            policy will continue to apply to your information.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights and choices",
    body: (
      <>
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>Access the personal information we hold about you.</li>
          <li>Correct information that is wrong or out of date.</li>
          <li>Ask us to delete your information, subject to what the law requires us to keep.</li>
          <li>Object to or limit how we use your information.</li>
          <li>Withdraw consent, for example to marketing emails.</li>
        </ul>
        <p>
          To use any of these rights, email us at {mail}. We can&apos;t change or delete data that is recorded on the
          blockchain, because no one controls it.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We use industry-standard measures such as encryption, secure connections and biometric or passcode locks in the
        app to protect your information. No system is completely secure, so keep your device, passcode and recovery
        phrase safe and never share your recovery phrase with anyone, including people who say they work for Orova.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <p>
        We keep personal information only for as long as we need it for the purposes in this policy, or as long as the
        law requires. Contact messages are deleted when they are no longer needed to answer you or keep a record of our
        conversation.
      </p>
    ),
  },
  {
    id: "international",
    title: "International transfers",
    body: (
      <p>
        We and our service providers may process information in countries other than the one you live in. When we do,
        we take steps to make sure it stays protected as described in this policy.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        The Services are not meant for anyone under 13, and we do not knowingly collect information from children under
        13. If you think a child has given us information, email {mail} and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. When we do, we will change the date at the top of this page, and
        for important changes we will let you know in the app or by email.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: <p>If you have questions about this policy or your information, email us at {mail}.</p>,
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={<p>Your keys stay on your device and your voice commands stay with you. Here is what we do collect, and why.</p>}
      sections={SECTIONS}
      other={{ label: "Terms of Service", href: "/terms-of-service" }}
    />
  );
}
