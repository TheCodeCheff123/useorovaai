"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";

/**
 * The orb in the "Build with Orova" card, made to look like an AI that is talking.
 * A simulated voice level (--level, 0 to 1) rises and falls in syllable-like bursts,
 * grouped into phrases with short pauses. It only runs while the orb is on screen.
 */
export default function TalkingOrb({ src, size = 200 }: { src: string; size?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let level = 0;
    let target = 0;
    let nextSyllable = 0;
    let phraseEnd = 0;
    let pauseEnd = 0;

    const tick = (t: number) => {
      if (t > pauseEnd && phraseEnd === 0) phraseEnd = t + 1600 + Math.random() * 1800; // start a phrase
      const talking = phraseEnd > 0 && t < phraseEnd;
      if (talking && t > nextSyllable) {
        target = Math.random() < 0.2 ? 0.12 : 0.4 + Math.random() * 0.6;
        nextSyllable = t + 80 + Math.random() * 120;
      }
      if (phraseEnd > 0 && t >= phraseEnd) {
        phraseEnd = 0; // phrase over: breathe for a moment
        pauseEnd = t + 500 + Math.random() * 900;
        target = 0;
      }
      level += (target - level) * (target > level ? 0.32 : 0.1);
      el.style.setProperty("--level", level.toFixed(3));
      el.classList.toggle("is-talking", talking);
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span ref={ref} className="talk-orb" style={{ width: size, height: size }} aria-hidden="true">
      <span className="talk-aura" />
      <span className="talk-waves">
        <i />
        <i />
        <i />
      </span>
      <img className="talk-art" src={src} alt="" width={size} height={size} />
      <span className="talk-core" />
    </span>
  );
}
