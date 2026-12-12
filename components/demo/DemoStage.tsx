"use client";

import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Icon, Logo } from "@/components/ui";
import { DOWNLOAD_PATH } from "@/lib/site";
import OrovaDemo from "./OrovaDemo";
import type { DemoHandle } from "./OrovaDemo";
import { DEFAULT_PIN } from "./data";

const SCREEN_W = 390;
const SCREEN_H = 844;
const BEZEL = 14;
const TRY = ["Send $5 to Tunde", "Send $2 to Ada", "Swap $20 to Solana", "How much do I have?"];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function DemoStage() {
  const demo = useRef<DemoHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ mobile: boolean; scale: number; height: number } | null>(null);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      if (vw < 640) {
        const scale = vw / SCREEN_W;
        const bar = 52;
        setFit({ mobile: true, scale, height: Math.max(640, (window.innerHeight - bar) / scale) });
      } else {
        const el = stage.current;
        const availH = (el?.clientHeight ?? window.innerHeight) - 8;
        const availW = (el?.clientWidth ?? vw) - 8;
        const scale = Math.min(1, availH / (SCREEN_H + BEZEL * 2), availW / (SCREEN_W + BEZEL * 2));
        setFit({ mobile: false, scale, height: SCREEN_H });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const app = fit && (
    <div
      className="demo-scaler"
      style={{ width: SCREEN_W * fit.scale, height: fit.height * fit.scale }}
    >
      <div style={{ width: SCREEN_W, height: fit.height, transform: `scale(${fit.scale})`, transformOrigin: "0 0" }}>
        <OrovaDemo handle={demo} height={fit.height} />
      </div>
    </div>
  );

  return (
    <main className={`demo-page${fit?.mobile ? " is-mobile" : ""}`}>
      <div className="demo-glow" aria-hidden="true" />

      <header className="demo-bar">
        <a href="/" aria-label="Back to Orova">
          <Logo />
        </a>
        <div className="demo-bar-actions">
          <button type="button" className="demo-link" onClick={() => demo.current?.restart()}>
            Restart
          </button>
          <Button href={DOWNLOAD_PATH} small>
            Get the app
          </Button>
        </div>
      </header>

      <motion.aside
        className="demo-panel"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
      >
        <Fade>
          <a href="/" className="demo-back">
            <Icon name="arrow" size={16} /> Back to orova.ai
          </a>
        </Fade>
        <Fade>
          <span className="demo-eyebrow">
            <i /> Live demo
          </span>
        </Fade>
        <Fade>
          <h1>Try Orova before you download it</h1>
        </Fade>
        <Fade>
          <p className="demo-lead">
            A working prototype of the Orova app, built from our designs. Tap around, type a request or approve a payment. Everything uses sample money, so
            nothing real moves.
          </p>
        </Fade>
        <Fade>
          <p className="demo-label">Ask Orova</p>
          <div className="demo-try">
            {TRY.map((t) => (
              <motion.button key={t} type="button" onClick={() => demo.current?.run(t)} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
                “{t}”
              </motion.button>
            ))}
          </div>
        </Fade>
        <Fade>
          <div className="demo-pin">
            <span>Demo PIN</span>
            <strong>{DEFAULT_PIN.split("").join(" ")}</strong>
            <small>or the PIN you create during setup</small>
          </div>
        </Fade>
        <Fade>
          <div className="demo-actions">
            <Button variant="secondary" small onClick={() => demo.current?.skipToHome()}>
              Skip to home
            </Button>
            <Button variant="secondary" small onClick={() => demo.current?.restart()}>
              Restart demo
            </Button>
            <Button href={DOWNLOAD_PATH} small arrow>
              Get the app
            </Button>
          </div>
        </Fade>
      </motion.aside>

      <div className="demo-stage" ref={stage}>
        {fit &&
          (fit.mobile ? (
            app
          ) : (
            <motion.div
              className="demo-phone"
              style={{ padding: BEZEL * fit.scale, borderRadius: 62 * fit.scale }}
              initial={{ opacity: 0, y: 40, rotateX: 12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
            >
              <div className="demo-screen" style={{ borderRadius: 48 * fit.scale }}>
                {app}
              </div>
              <span className="demo-island" style={{ top: (BEZEL + 11) * fit.scale, width: 120 * fit.scale, height: 34 * fit.scale }} />
            </motion.div>
          ))}
      </div>
    </main>
  );
}

function Fade({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 140, damping: 20 } } }}
    >
      {children}
    </motion.div>
  );
}
