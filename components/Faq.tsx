"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { EASE, Item, Stagger } from "./motion";

export default function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState(0);
  return (
    <Stagger className="faq-list" gap={0.1}>
      {items.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <Item key={q} className={`card faq-item${isOpen ? " is-open" : ""}`}>
            <motion.span className="faq-bg" initial={false} animate={{ opacity: isOpen ? 1 : 0 }} transition={{ duration: 0.4 }} aria-hidden="true" />
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                <span>{q}</span>
                <motion.span className="toggle" aria-hidden="true" animate={{ rotate: isOpen ? 135 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
                  <img src="/icons/plus.svg" alt="" width={15} height={15} />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-${i}`}
                  key="answer"
                  className="faq-answer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <motion.p initial={{ y: -8 }} animate={{ y: 0 }} exit={{ y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                    {a}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </Item>
        );
      })}
    </Stagger>
  );
}
