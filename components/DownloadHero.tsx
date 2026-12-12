"use client";
/* eslint-disable @next/next/no-img-element */

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { APPLE_PATH, GOOGLE_PLAY_PATH } from "@/lib/brand-icons";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";
import { EASE } from "./motion";
import { Icon, Logo } from "./ui";

const TITLE = [["Your", "wallet,"], ["now", "it", "listens."]];

export default function DownloadHero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const rotY = useSpring(useTransform(mx, [-1, 1], [-14, 14]), spring);
  const rotX = useSpring(useTransform(my, [-1, 1], [10, -10]), spring);
  const farX = useSpring(useTransform(mx, [-1, 1], [-30, 30]), spring);
  const farY = useSpring(useTransform(my, [-1, 1], [-20, 20]), spring);
  const nearX = useSpring(useTransform(mx, [-1, 1], [24, -24]), spring);
  const nearY = useSpring(useTransform(my, [-1, 1], [16, -16]), spring);

  let w = 0;
  return (
    <main
      className="dl"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      <div className="dl-aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <motion.header className="dl-top wrap" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
        <a href="/" aria-label="Orova home">
          <Logo />
        </a>
        <a className="dl-back" href="/">
          Back to site
        </a>
      </motion.header>

      <div className="dl-grid wrap">
        <div className="dl-copy">
          <motion.span className="dl-eyebrow" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }}>
            <i className="live-dot" />
            The Orova app is here
          </motion.span>
          <h1 aria-label="Your wallet, now it listens.">
            {TITLE.map((line, li) => (
              <span key={li} className="split-line" aria-hidden="true">
                {line.map((word) => {
                  const d = 0.3 + w++ * 0.08;
                  return (
                    <span key={word} className="split-mask">
                      <motion.span
                        className={word === "listens." ? "split-word dl-grad" : "split-word"}
                        initial={{ y: "115%", rotate: 6 }}
                        animate={{ y: "0%", rotate: 0 }}
                        transition={{ duration: 1, ease: EASE, delay: d }}
                      >
                        {word}
                      </motion.span>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 20, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.75, ease: EASE }}>
            Send, swap and check your crypto on Solana by saying it. Orova checks every transaction before anything
            moves, and your keys never leave your phone.
          </motion.p>
          <motion.div
            className="stores"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.9 } } }}
          >
            <StoreButton href={PLAY_STORE_URL} small="Get it on" name="Google Play" path={GOOGLE_PLAY_PATH} play />
            <StoreButton href={APP_STORE_URL} small="Download on the" name="App Store" path={APPLE_PATH} />
          </motion.div>
          <motion.ul
            className="dl-perks"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 1.2 } } }}
          >
            {["Non-custodial", "Built on Solana", "Voice-first"].map((t) => (
              <motion.li key={t} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>
                <Icon name="check" size={16} />
                {t}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <div className="dl-stage">
          <motion.img
            className="dl-orb"
            src="/orb-web.svg"
            alt=""
            width={600}
            height={600}
            style={{ x: farX, y: farY }}
            initial={{ opacity: 0, scale: 0.6, rotate: -40 }}
            animate={{ opacity: 0.9, scale: 1, rotate: 0 }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
          />
          <motion.div
            className="phone-wrap"
            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1400 }}
            initial={{ opacity: 0, y: 160, rotateZ: -10 }}
            animate={{ opacity: 1, y: 0, rotateZ: 0 }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.35 }}
          >
            <div className="phone-float">
              <IPhone16 />
            </div>
          </motion.div>

          <motion.div className="dl-chip dl-chip-you" style={{ x: nearX, y: nearY }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16, delay: 1.3 }}>
            Orova, send $5 to Tunde
          </motion.div>
          <motion.div className="dl-chip dl-chip-orova" style={{ x: nearX, y: nearY }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16, delay: 1.75 }}>
            <Icon name="check" size={16} />
            Sent. Tunde has your $5.
          </motion.div>
          <motion.div className="dl-chip dl-chip-safe" style={{ x: farX, y: nearY }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16, delay: 2.1 }}>
            <Icon name="shield" size={16} />
            Looks safe
          </motion.div>
        </div>
      </div>
    </main>
  );
}

function StoreButton({ href, small, name, path, play }: { href: string; small: string; name: string; path: string; play?: boolean }) {
  return (
    <motion.a
      className="store"
      href={href}
      target="_blank"
      rel="noopener"
      variants={{ hidden: { opacity: 0, y: 24, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 18 } } }}
      whileHover={{ y: -4, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        {play && (
          <defs>
            <linearGradient id="play-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#00d7fe" />
              <stop offset="0.35" stopColor="#00f076" />
              <stop offset="0.65" stopColor="#ffd500" />
              <stop offset="1" stopColor="#ff3a44" />
            </linearGradient>
          </defs>
        )}
        <path d={path} fill={play ? "url(#play-grad)" : "#fff"} />
      </svg>
      <span>
        <small>{small}</small>
        <b>{name}</b>
      </span>
    </motion.a>
  );
}

/** iPhone 16 frame drawn in CSS around a screen from the Orova app design. */
function IPhone16() {
  return (
    <div className="iphone" role="img" aria-label="The Orova app home screen on an iPhone 16">
      <span className="iphone-btn iphone-action" />
      <span className="iphone-btn iphone-vol-up" />
      <span className="iphone-btn iphone-vol-down" />
      <span className="iphone-btn iphone-power" />
      <span className="iphone-btn iphone-camera" />
      <div className="iphone-body">
        <div className="iphone-screen">
          <Image src="/screens/home.webp" alt="" fill sizes="(max-width: 860px) 70vw, 340px" priority />
          <span className="iphone-glare" />
        </div>
        <span className="iphone-island" />
      </div>
    </div>
  );
}
