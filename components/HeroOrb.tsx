"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./ui";

const LINES: [string, string][] = [
  ["Orova, send 2 SOL to Alex.", "Sent. Alex has your 2 SOL."],
  ["Orova, swap 5 SOL for USDC.", "Swapped. USDC is in your wallet."],
  ["Orova, is this transaction safe?", "Looks safe. Nothing unusual found."],
  ["Orova, what moved today?", "Here's your market summary."],
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function HeroOrb() {
  const [you, setYou] = useState(LINES[0][0]);
  const [reply, setReply] = useState(LINES[0][1]);
  const [showYou, setShowYou] = useState(true);
  const [showReply, setShowReply] = useState(true);
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [ripple, setRipple] = useState(0);
  const run = useRef(0);
  const index = useRef(0);

  const speak = useCallback(async (i: number) => {
    const id = ++run.current;
    const dead = () => id !== run.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [a, b] = LINES[i];
    setShowYou(false);
    setShowReply(false);
    await wait(350);
    if (dead()) return;
    setRipple((r) => r + 1);
    setSpeaking(true);
    setShowYou(true);
    if (calm) setYou(a);
    else {
      setTyping(true);
      for (let k = 1; k <= a.length; k++) {
        setYou(a.slice(0, k));
        await wait(38);
        if (dead()) return;
      }
      setTyping(false);
    }
    await wait(700);
    if (dead()) return;
    setSpeaking(false);
    setReply(b);
    setShowReply(true);
    setRipple((r) => r + 1);
    await wait(3600);
    if (dead() || calm) return;
    while (document.hidden) {
      await wait(600);
      if (dead()) return;
    }
    index.current = (index.current + 1) % LINES.length;
    speak(index.current);
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = calm ? undefined : setTimeout(() => speak((index.current = 1)), 3200);
    return () => {
      clearTimeout(t);
      run.current++;
    };
  }, [speak]);

  return (
    <div className={`orb${speaking ? " orb-speaking" : ""}`}>
      <img className="orb-art" src="/orb-web.svg" alt="" width={600} height={600} />
      <span key={ripple} className="orb-ripple" aria-hidden="true" />
      <button
        className="orb-btn"
        aria-label="Play the next voice command example"
        onClick={() => speak((index.current = (index.current + 1) % LINES.length))}
      />
      <div className={`bubble bubble-you${showYou ? "" : " bubble-hide"}${typing ? " caret" : ""}`} aria-hidden="true">
        {you}
      </div>
      <div className={`bubble bubble-orova${showReply ? "" : " bubble-hide"}`} aria-hidden="true">
        <Icon name="check" size={18} />
        <span>{reply}</span>
      </div>
    </div>
  );
}
