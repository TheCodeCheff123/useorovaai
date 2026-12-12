"use client";
/* eslint-disable @next/next/no-img-element */

import { motion } from "framer-motion";
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { EASE, slideIn } from "./motion";

/* Market chart (sample data) */

const RANGES = {
  "24H": { n: 24, unit: "hours", per: 1, seed: 7, base: 148, amp: 1.2 },
  "7D": { n: 28, unit: "days", per: 4, seed: 3, base: 141, amp: 3.4 },
  "30D": { n: 30, unit: "days", per: 1, seed: 11, base: 128, amp: 4.6 },
} as const;
type Range = keyof typeof RANGES;

export function MarketChart() {
  const [range, setRange] = useState<Range>("7D");
  const { n, unit, per, seed, base, amp } = RANGES[range];
  const [hover, setHover] = useState<number | null>(null);
  const i = hover ?? n - 1;

  const { pts, line, area } = useMemo(() => {
    const pts = Array.from({ length: n }, (_, k) =>
      base + ((150 - base) * k) / (n - 1) + amp * (k === n - 1 ? 0 : Math.sin(k * 0.55 + seed) + 0.5 * Math.sin(k * 1.27 + seed * 2)),
    );
    const lo = Math.min(...pts), hi = Math.max(...pts);
    const X = (k: number) => (k / (n - 1)) * 400;
    const Y = (v: number) => 140 - ((v - lo) / (hi - lo)) * 125;
    const line = pts
      .map((v, k) => {
        if (!k) return `M0 ${Y(v)}`;
        const mx = (X(k - 1) + X(k)) / 2;
        return `C${mx} ${Y(pts[k - 1])} ${mx} ${Y(v)} ${X(k)} ${Y(v)}`;
      })
      .join("");
    return { pts, line, area: `${line}V150H0Z` };
  }, [n, base, amp, seed]);

  const ago = Math.round((n - 1 - i) / per);
  const label = i === n - 1 ? "now" : ago < 1 ? "today" : `${ago} ${ago === 1 ? unit.slice(0, -1) : unit} ago`;
  const x = (i / (n - 1)) * 400;

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - b.left) / b.width) * (n - 1)))));
  };

  return (
    <div className="chart">
      <div className="chart-top">
        <div>
          <b>${pts[i].toFixed(2)}</b>
          <small>SOL sample, {label}</small>
        </div>
        <div className="segments" role="group" aria-label="Time range">
          {(Object.keys(RANGES) as Range[]).map((r) => (
            <button key={r} type="button" aria-pressed={r === range} onClick={() => { setRange(r); setHover(null); }}>
              {r}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 400 150" preserveAspectRatio="none" role="img" aria-label="Sample SOL price chart" onPointerMove={move} onPointerLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="chart-fill" x2="0" y2="1">
            <stop stopColor="#c93bf7" stopOpacity=".45" />
            <stop offset="1" stopColor="#c93bf7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          key={`a${range}`}
          d={area}
          fill="url(#chart-fill)"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.7 }}
        />
        <motion.path
          key={`l${range}`}
          d={line}
          fill="none"
          stroke="#ed9aff"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: EASE }}
        />
        <motion.line
          x1={x}
          x2={x}
          y1="0"
          y2="150"
          stroke="#6cf2b3"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          animate={{ x1: x, x2: x }}
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
        />
      </svg>
    </div>
  );
}

/* Permission switches */

const PERMS = [
  { label: "Hedge my funds", on: true },
  { label: "Optimize investments", on: false },
  { label: "Block risky transactions", on: true },
];

export function Permissions() {
  const [on, setOn] = useState(PERMS.map((p) => p.on));
  const count = on.filter(Boolean).length;
  return (
    <motion.div
      className="perms"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
    >
      {PERMS.map((p, k) => (
        <motion.label key={p.label} variants={slideIn}>
          {p.label}
          <input type="checkbox" role="switch" checked={on[k]} onChange={() => setOn((s) => s.map((v, j) => (j === k ? !v : v)))} />
        </motion.label>
      ))}
      <motion.p role="status" variants={slideIn}>
        <motion.span key={count} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {count ? `${count} of 3 permissions on` : "Orova asks you every time"}
        </motion.span>
      </motion.p>
    </motion.div>
  );
}

/* Press and hold */

export function HoldToUnlock() {
  const [p, setP] = useState(0);
  const [ok, setOk] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const prog = useRef(0);

  const step = (d: number) => {
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      prog.current = Math.max(0, Math.min(100, prog.current + d));
      setP(prog.current);
      if (prog.current >= 100) {
        clearInterval(timer.current);
        setOk(true);
        setTimeout(() => {
          prog.current = 0;
          setP(0);
          setOk(false);
        }, 2600);
      } else if (prog.current <= 0) clearInterval(timer.current);
    }, 16);
  };
  const press = () => !ok && step(2);
  const lift = () => !ok && prog.current > 0 && step(-5);

  return (
    <button
      type="button"
      className={`hold${ok ? " hold-ok" : ""}`}
      onPointerDown={press}
      onPointerUp={lift}
      onPointerLeave={lift}
      onPointerCancel={lift}
      onBlur={lift}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          press();
        }
      }}
      onKeyUp={lift}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="ring" style={{ ["--p" as string]: p }}>
        <span className="ring-sweep" aria-hidden="true" />
        <span className="ring-inner">
          <span className="fp">
            <img src="/icons/fingerprint-accent.svg" alt="" width={56} height={56} />
            <span className="fp-fill" style={p > 0 ? { clipPath: `inset(${100 - p}% 0 0 0)`, animation: "none" } : undefined} />
            {!ok && <span className="fp-line" style={p > 0 ? { top: `${100 - p}%`, animation: "none" } : undefined} />}
          </span>
        </span>
      </span>
      <small aria-live="polite">{ok ? "Unlocked" : "Press and hold to unlock"}</small>
    </button>
  );
}
