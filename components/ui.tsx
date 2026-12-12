/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return <img src={`/icons/${name}.svg`} alt="" width={size} height={size} className={className} aria-hidden="true" />;
}

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? "logo logo-lg" : "logo"}>
      <img src="/logo-mark.svg" alt="" width={large ? 44 : 34} height={large ? 44 : 34} />
      Orova
    </span>
  );
}

type ButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary";
  small?: boolean;
  arrow?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

export function Button({ children, href, variant = "primary", small, arrow, type = "button", onClick, disabled }: ButtonProps) {
  const className = `btn btn-${variant}${small ? " btn-sm" : ""}`;
  const content = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={17} />}
    </>
  );
  if (href) {
    const external = href.startsWith("http");
    return (
      <a className={className} href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
        {content}
      </a>
    );
  }
  return (
    <button className={className} type={type} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  );
}

/** The voice bars used in the security card; heights come from the Figma frames. */
export function Bars({ heights }: { heights: number[] }) {
  return (
    <span className="bars" aria-hidden="true">
      {heights.map((h, i) => (
        <i key={i} style={{ height: h, animationDelay: `-${i * 0.13}s` }} />
      ))}
    </span>
  );
}
