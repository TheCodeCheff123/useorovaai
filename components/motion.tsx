"use client";

import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Respect the visitor's reduced-motion setting everywhere. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

const VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 36, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 220, damping: 20 } },
};

export const slideIn: Variants = {
  hidden: { opacity: 0, x: -28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
};

type RevealProps = HTMLMotionProps<"div"> & { delay?: number; variants?: Variants };

/** Fades and lifts its content in once it scrolls into view. */
export function Reveal({ delay = 0, variants = fadeUp, children, ...rest }: RevealProps) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={VIEW} variants={variants} transition={{ delay }} {...rest}>
      {children}
    </motion.div>
  );
}

type StaggerProps = HTMLMotionProps<"div"> & { gap?: number; delay?: number; as?: "div" | "ul" | "ol" };

/** Reveals its <Item> children one after another. */
export function Stagger({ gap = 0.1, delay = 0, as = "div", children, ...rest }: StaggerProps) {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      initial="hidden"
      whileInView="show"
      viewport={VIEW}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

type ItemProps = HTMLMotionProps<"div"> & { variants?: Variants; as?: "div" | "li" | "article" };

export function Item({ variants = fadeUp, as = "div", children, ...rest }: ItemProps) {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag variants={variants} {...rest}>
      {children}
    </Tag>
  );
}

/** Headline whose words rise out of a mask, one by one. Use "\n" for a line break. */
export function SplitTitle({ text, as = "h2", className, accent }: { text: string; as?: "h1" | "h2"; className?: string; accent?: string }) {
  const Tag = motion[as];
  const lines = text.split("\n");
  let i = 0;
  return (
    <Tag className={className} initial="hidden" whileInView="show" viewport={VIEW} aria-label={text.replace("\n", " ")}>
      {lines.map((line, li) => (
        <span key={li} className="split-line" aria-hidden="true">
          {line.split(" ").map((word, wi) => {
            const d = i++ * 0.07;
            return (
              <span key={wi} className="split-mask">
                <motion.span
                  className={word === accent ? "split-word mint" : "split-word"}
                  variants={{
                    hidden: { y: "110%", rotate: 4, opacity: 0 },
                    show: { y: "0%", rotate: 0, opacity: 1, transition: { duration: 0.9, ease: EASE, delay: d } },
                  }}
                >
                  {word}
                </motion.span>
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

/** Section heading: split title plus an intro line that fades in after it. */
export function MotionHead({ title, intro, center, soft, accent }: { title: string; intro: string; center?: boolean; soft?: boolean; accent?: string }) {
  return (
    <div className={`head${center ? " head-center" : ""}${soft ? " head-soft" : ""}`}>
      <SplitTitle text={title} accent={accent} />
      <Reveal delay={0.25}>
        <p>{intro}</p>
      </Reveal>
    </div>
  );
}

/** Card that tilts toward the pointer with a moving highlight. */
export function TiltCard({ children, className, onClick, as = "div" }: { children: ReactNode; className?: string; onClick?: () => void; as?: "div" | "button" }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 18 });
  const gx = useTransform(mx, (v) => `${v * 100}%`);
  const gy = useTransform(my, (v) => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(320px circle at ${gx} ${gy}, rgba(190, 70, 230, 0.28), transparent 70%)`;
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      className={className}
      onClick={onClick}
      {...(as === "button" ? { type: "button" } : {})}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - b.left) / b.width);
        my.set((e.clientY - b.top) / b.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      variants={popIn}
      whileTap={{ scale: 0.98 }}
    >
      <motion.span className="tilt-glow" style={{ background: glow }} aria-hidden="true" />
      {children}
    </Tag>
  );
}
