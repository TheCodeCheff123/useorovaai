"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/* Building blocks of the Orova app, matched to the "Mobile App Prototype" components in Figma. */

const ICON = "/demo/icons/";

export function Ic({ name, size = 22 }: { name: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="oa-ic" src={`${ICON}${name}.svg`} alt="" width={size} height={size} draggable={false} />;
}

export function IconBtn({ icon, label, onClick, size = 48 }: { icon: string; label: string; onClick?: () => void; size?: number }) {
  return (
    <button type="button" className="oa-iconbtn" style={{ width: size, height: size }} aria-label={label} onClick={onClick}>
      <Ic name={icon} />
    </button>
  );
}

export function AppBar({ title, onBack, right }: { title?: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="oa-header">
      <div className="oa-appbar">
        {onBack ? <IconBtn icon="back" label="Back" onClick={onBack} /> : <span className="oa-spacer" />}
        {title != null && <p className="oa-bartitle">{title}</p>}
        {right ?? <span className="oa-spacer" />}
      </div>
    </header>
  );
}

export function Btn({
  children,
  variant = "primary",
  onClick,
  disabled,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      className={`oa-btn oa-btn-${variant}`}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
    >
      {children}
    </motion.button>
  );
}

export function Chip({ children, onClick, active }: { children: ReactNode; onClick?: () => void; active?: boolean }) {
  return (
    <motion.button type="button" className={`oa-chip${active ? " is-active" : ""}`} onClick={onClick} whileTap={{ scale: 0.95 }}>
      {children}
    </motion.button>
  );
}

export function Avatar({ children, size = 44 }: { children: ReactNode; size?: number }) {
  return (
    <span className="oa-avatar" style={{ width: size, height: size }}>
      {typeof children === "string" && children.length <= 2 ? <span className="oa-avatar-text">{children}</span> : children}
    </span>
  );
}

export function Group({ children }: { children: ReactNode }) {
  return <div className="oa-group">{children}</div>;
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="oa-label">{children}</p>;
}

export function Row({
  lead,
  title,
  sub,
  value,
  valueSub,
  positive,
  chevron,
  trailing,
  onClick,
  danger,
}: {
  lead?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  value?: ReactNode;
  valueSub?: ReactNode;
  positive?: boolean;
  chevron?: boolean;
  trailing?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
}) {
  const inner = (
    <>
      {lead}
      <span className="oa-row-text">
        <span className={`oa-row-title${danger ? " is-danger" : ""}`}>{title}</span>
        {sub != null && <span className="oa-row-sub">{sub}</span>}
      </span>
      {value != null && (
        <span className="oa-row-value">
          <span className={positive ? "is-positive" : undefined}>{value}</span>
          {valueSub != null && <span className="oa-row-sub">{valueSub}</span>}
        </span>
      )}
      {trailing}
      {chevron && <Ic name="chevron" size={18} />}
    </>
  );
  return onClick ? (
    <button type="button" className="oa-row" onClick={onClick}>
      {inner}
    </button>
  ) : (
    <div className="oa-row">{inner}</div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <span
      role="switch"
      aria-checked={on}
      aria-label={label}
      tabIndex={0}
      className="oa-switch"
      onClick={(e) => {
        e.stopPropagation();
        onChange(!on);
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange(!on);
        }
      }}
    >
      <Ic name={on ? "switch-on" : "switch-off"} size={50} />
    </span>
  );
}

export function Orb({
  size,
  onClick,
  label = "Talk to Orova",
  live,
  hero,
}: {
  size: number;
  onClick?: () => void;
  label?: string;
  live?: boolean;
  hero?: boolean;
}) {
  // Both Figma orb exports carry their own glow, so the image overflows its slot:
  // home orb inset -39% of the slot, welcome (hero) orb inset -25.09%.
  const content = (
    <span className={`oa-orb${hero ? " is-hero" : ""}${live ? " is-live" : ""}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={hero ? "/demo/orb-hero.svg" : "/demo/orb.svg"} alt="" draggable={false} />
    </span>
  );
  return onClick ? (
    <motion.button type="button" className="oa-orb-btn" aria-label={label} onClick={onClick} whileTap={{ scale: 0.94 }}>
      {content}
    </motion.button>
  ) : (
    content
  );
}

export function MiniOrb({ size = 26 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="oa-miniorb" src="/demo/orb-app.svg" alt="" width={size} height={size} draggable={false} />;
}

export function StepDots({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <span className="oa-steps" aria-label={`Step ${step + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <motion.i key={i} className={i === step ? "is-on" : undefined} layout transition={{ type: "spring", stiffness: 400, damping: 30 }} />
      ))}
    </span>
  );
}

export function PinDots({ count, error }: { count: number; error?: boolean }) {
  return (
    <motion.span
      className={`oa-pindots${error ? " is-error" : ""}`}
      animate={error ? { x: [0, -10, 10, -7, 7, -3, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      aria-label={`${count} of 4 digits entered`}
    >
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className={i < count ? "is-on" : undefined} />
      ))}
    </motion.span>
  );
}

export function Keypad({ onKey, decimal }: { onKey: (k: string) => void; decimal?: boolean }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", decimal ? "." : "", "0", "del"];
  return (
    <div className="oa-keypad">
      {keys.map((k, i) =>
        k === "" ? (
          <span key={i} className="oa-key is-empty" />
        ) : (
          <motion.button
            key={i}
            type="button"
            className="oa-key"
            aria-label={k === "del" ? "Delete" : k}
            onClick={() => onKey(k)}
            whileTap={{ scale: 0.92, backgroundColor: "#221c28" }}
          >
            {k === "del" ? <Ic name="delete" size={26} /> : k}
          </motion.button>
        ),
      )}
    </div>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose?: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="oa-sheet-layer" key="sheet" initial="hidden" animate="show" exit="hidden">
          <motion.button
            type="button"
            className="oa-scrim"
            aria-label="Close"
            onClick={onClose}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            className="oa-sheet"
            role="dialog"
            variants={{ hidden: { y: "100%" }, show: { y: 0 } }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DetailRows({ rows }: { rows: [string, string][] }) {
  return (
    <>
      {rows.map(([k, v]) => (
        <div className="oa-detail" key={k}>
          <span>{k}</span>
          <span>{v}</span>
        </div>
      ))}
    </>
  );
}

export function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  autoFocus,
  onFocus,
}: {
  value: string;
  onChange?: (v: string) => void;
  onSubmit?: () => void;
  placeholder: string;
  autoFocus?: boolean;
  onFocus?: () => void;
}) {
  return (
    <form
      className="oa-composer"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={onFocus}
        autoFocus={autoFocus}
        aria-label={placeholder}
        enterKeyHint="send"
      />
      {value.trim() && (
        <motion.button type="submit" className="oa-composer-send" aria-label="Send" initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <Ic name="send" size={20} />
        </motion.button>
      )}
    </form>
  );
}
