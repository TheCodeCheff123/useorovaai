"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { EASE } from "./motion";

const WORDS = [["Your", "voice,"], ["your", "wallet"]];

export function HeroCopy({ children }: { children: ReactNode }) {
  let i = 0;
  return (
    <div className="hero-copy">
      <h1 aria-label="Your voice, your wallet">
        {WORDS.map((line, li) => (
          <span key={li} className="split-line" aria-hidden="true">
            {line.map((w) => {
              const d = 0.15 + i++ * 0.09;
              return (
                <span key={w} className="split-mask">
                  <motion.span
                    className="split-word"
                    initial={{ y: "115%", rotate: 6, opacity: 0 }}
                    animate={{ y: "0%", rotate: 0, opacity: 1 }}
                    transition={{ duration: 1, ease: EASE, delay: d }}
                  >
                    {w}
                  </motion.span>{" "}
                </span>
              );
            })}
          </span>
        ))}
      </h1>
      <motion.div
        className="hero-rest"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.6 } } }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HeroItem({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Orb entrance plus a slow drift as the hero scrolls away. */
export function HeroOrbStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [0, 140]), { stiffness: 80, damping: 20 });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  return (
    <motion.div
      ref={ref}
      className="orb-stage"
      style={{ y, scale }}
      initial={{ opacity: 0, scale: 0.7, rotate: -25, filter: "blur(20px)" }}
      animate={{ opacity: 1, rotate: 0, filter: "blur(0px)" }}
      transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

export function PartnersIntro({ children }: { children: ReactNode }) {
  return (
    <motion.div className="partners" aria-label="Our partners" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.1, ease: EASE }}>
      {children}
    </motion.div>
  );
}
