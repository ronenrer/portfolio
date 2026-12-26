"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

/** Section label that drops in from above when it scrolls into view. */
export function SectionLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  // Observe the static wrapper, not the moving label.
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="block py-1">
      <motion.span
        className={`block ${className}`}
        initial={reduce ? false : { y: -140, opacity: 0 }}
        animate={inView ? { y: 0, opacity: 1 } : undefined}
        transition={{
          y: { duration: 1.3, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.5, ease: "easeOut" },
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}
