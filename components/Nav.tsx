"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DOWNLOAD_PATH, NAV_LINKS } from "@/lib/site";
import { EASE } from "./motion";
import { Button, Logo } from "./ui";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <motion.nav
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      className={`nav wrap${scrolled ? " nav-solid" : ""}${open ? " nav-open" : ""}`} aria-label="Main">
      <a href="#top" aria-label="Orova home">
        <Logo />
      </a>
      <ul id="nav-menu">
        {NAV_LINKS.map((l) => (
          <li key={l.href}>
            <a href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <div className="nav-end">
        <Button href={DOWNLOAD_PATH} variant="secondary" small>
          Get our app
        </Button>
        <button
          className="burger"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </motion.nav>
  );
}
