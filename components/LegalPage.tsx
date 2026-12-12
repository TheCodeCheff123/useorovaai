"use client";

import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { DOWNLOAD_PATH } from "@/lib/site";
import { EASE } from "./motion";
import { Button, Logo } from "./ui";

export type LegalSection = { id: string; title: string; body: ReactNode };

type Props = {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
  other: { label: string; href: string };
};

export default function LegalPage({ title, updated, intro, sections, other }: Props) {
  const [active, setActive] = useState(sections[0]?.id);

  // Highlight the section currently being read.
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sections]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="lg-top wrap">
        <a href="/" aria-label="Orova home">
          <Logo />
        </a>
        <nav aria-label="Legal">
          <a href={other.href}>{other.label}</a>
          <Button href={DOWNLOAD_PATH} variant="secondary" small>
            Get our app
          </Button>
        </nav>
      </header>

      <main id="main" className="lg wrap">
        <motion.div className="lg-hero" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
          <span className="lg-eyebrow">Legal</span>
          <h1>{title}</h1>
          <p className="lg-updated">Last updated {updated}</p>
          <div className="lg-intro">{intro}</div>
        </motion.div>

        <div className="lg-body">
          <motion.aside className="lg-toc" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }}>
            <p>On this page</p>
            <ol>
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </motion.aside>

          <article className="lg-article">
            {sections.map((s, i) => (
              <motion.section
                key={s.id}
                id={s.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <h2>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                {s.body}
              </motion.section>
            ))}
          </article>
        </div>
      </main>

      <footer className="lg-foot wrap">
        <span>© 2026 Orova</span>
        <span>
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-of-service">Terms of Service</a>
          <a href="/">Home</a>
        </span>
      </footer>
    </>
  );
}
