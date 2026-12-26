"use client";

import { motion } from "framer-motion";
import type { ArchitectPanelProps } from "@/lib/portfolio-types";

export function ArchitectPanel({
  children,
  className = "",
  delay = 0,
}: ArchitectPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      className={`bg-surface border-arch transition-colors duration-300 hover:bg-surface-hover ${className}`}
    >
      {children}
    </motion.div>
  );
}
