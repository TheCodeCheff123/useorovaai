"use client";
/* eslint-disable @next/next/no-img-element */

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { EASE, popIn, slideIn } from "./motion";
import { Bars, Icon } from "./ui";

/* ---------- Checks every transaction ---------- */

// Each route follows a dashed curve in /connections.svg, from the hub to a pill.
const ROUTES = [
  { label: "Recipient", x: 8, y: 15, d: "M239.27 134C205 134 205 38.55 142.55 38.55" },
  { label: "Amount", x: 8, y: 110.5, d: "M239.27 134H142.55" },
  { label: "Token", x: 8, y: 206, d: "M239.27 134C205 134 205 229.45 142.55 229.45" },
  { label: "Contract", x: 417, y: 15, d: "M320.73 134C355 134 355 38.55 417.45 38.55" },
  { label: "Fees", x: 417, y: 110.5, d: "M320.73 134H417.45" },
  { label: "History", x: 417, y: 206, d: "M320.73 134C355 134 355 229.45 417.45 229.45" },
];
// Fire order: alternate sides so the pulses feel like a scan.
const ORDER = [0, 3, 1, 4, 2, 5];
const CYCLE = 3.2;

export function TransactionHub() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { margin: "0px 0px -15% 0px" });
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <div
      ref={ref}
      className={`hub${live ? " is-live" : ""}`}
      role="img"
      aria-label="Recipient, amount, token, contract, fees and history all feed into Orova's check"
      style={{ ["--cycle" as string]: `${CYCLE}s` }}
    >
      <motion.img
        className="hub-lines"
        src="/connections.svg"
        alt=""
        width={560}
        height={268}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={seen ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1, ease: EASE }}
      />
      <svg className="hub-flow" viewBox="0 0 560 268" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="pulse-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {ROUTES.map((r, i) => (
          <g key={r.label} style={{ animationDelay: `${(ORDER.indexOf(i) * CYCLE) / ROUTES.length}s` }} className="hub-route">
            <motion.path
              d={r.d}
              pathLength={1}
              className="hub-trace"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={seen ? { pathLength: 1, opacity: 1 } : {}}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: EASE }}
            />
            <path d={r.d} pathLength={1} className="hub-pulse" filter="url(#pulse-glow)" />
          </g>
        ))}
      </svg>
      {ROUTES.map((r, i) => (
        <motion.span
          key={r.label}
          className="hub-pill"
          style={{ left: `${(r.x / 560) * 100}%`, top: `${(r.y / 268) * 100}%`, ["--d" as string]: `${(ORDER.indexOf(i) * CYCLE) / ROUTES.length}s` }}
          initial={{ opacity: 0, x: r.x < 280 ? 60 : -60, scale: 0.7 }}
          animate={seen ? { opacity: 1, x: 0, scale: 1 } : {}}
          transition={{ type: "spring", stiffness: 170, damping: 17, delay: 0.55 + i * 0.07 }}
        >
          {r.label}
        </motion.span>
      ))}
      <motion.span
        className="hub-core"
        initial={{ scale: 0, rotate: -90 }}
        animate={seen ? { scale: 1, rotate: 0 } : {}}
        transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 }}
      >
        <span className="hub-ring" />
        <span className="hub-ring hub-ring-2" />
        <img src="/logo-mark.svg" alt="" width={72} height={72} />
      </motion.span>
    </div>
  );
}

/* ---------- Voice to chain flow ---------- */

export function VoiceFlow() {
  const steps = [
    { label: "You speak", node: <span className="disc"><Icon name="mic" size={30} /></span> },
    { label: "Orova checks", node: <img className="disc-mark" src="/logo-mark.svg" alt="" width={88} height={88} /> },
    { label: "Solana settles", node: <span className="disc"><Icon name="solana" size={30} /></span> },
  ];
  return (
    <motion.div className="flow" initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -15% 0px" }} variants={{ show: { transition: { staggerChildren: 0.28 } } }}>
      {steps.map((s, i) => (
        <FlowStep key={s.label} last={i === steps.length - 1} {...s} />
      ))}
    </motion.div>
  );
}

function FlowStep({ label, node, last }: { label: string; node: React.ReactNode; last: boolean }) {
  return (
    <>
      <motion.figure variants={popIn}>
        <motion.span className="flow-node" whileHover={{ scale: 1.08, rotate: 4 }}>
          {node}
        </motion.span>
        <figcaption>{label}</figcaption>
      </motion.figure>
      {!last && (
        <motion.span
          className="wire"
          variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.6, ease: EASE } } }}
          style={{ originX: 0 }}
        >
          <i className="wire-dot" />
        </motion.span>
      )}
    </>
  );
}

/* ---------- Security cards ---------- */

const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } };

export function AccessList() {
  return (
    <motion.ul className="access" initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }} variants={listVariants}>
      <motion.li className="access-on" variants={slideIn}>
        You
        <span>
          <motion.span
            className="key"
            variants={{ hidden: { rotate: -60, scale: 0.4 }, show: { rotate: [-60, 18, 0], scale: 1, transition: { duration: 0.9, delay: 0.5 } } }}
          >
            <Icon name="key" size={16} />
          </motion.span>
          Full control
        </span>
      </motion.li>
      {["Orova", "Anyone else"].map((who, i) => (
        <motion.li key={who} variants={slideIn}>
          {who}
          <span>
            <motion.span
              className="lock"
              variants={{ hidden: { y: -6, opacity: 0 }, show: { y: [-6, 2, 0], opacity: 1, transition: { duration: 0.5, delay: 0.7 + i * 0.15 } } }}
            >
              <Icon name="lock" size={16} />
            </motion.span>
            No access
          </span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

const LOCAL = [
  { text: "Send 2 SOL", bars: [8, 18, 25, 18, 20, 22, 8] },
  { text: "Swap SOL", bars: [13, 22, 16, 22, 25, 13, 13] },
  { text: "My balance", bars: [17, 13, 20, 27, 16, 18, 17] },
];

export function LocalCommands() {
  const ref = useRef<HTMLUListElement>(null);
  const live = useInView(ref);
  return (
    <motion.ul
      ref={ref}
      className={`local${live ? " is-live" : ""}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={listVariants}
    >
      {LOCAL.map((c) => (
        <motion.li key={c.text} variants={{ hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } } }}>
          <Bars heights={c.bars} />
          <span>{c.text}</span>
          <small>
            <i className="local-dot" />
            On device
          </small>
        </motion.li>
      ))}
    </motion.ul>
  );
}
