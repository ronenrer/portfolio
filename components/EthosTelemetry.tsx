"use client";

import { motion } from "framer-motion";
import { LiveThinkingWidget } from "@/components/LiveThinkingWidget";

export function EthosTelemetry() {
  return (
    <section className="section w-full py-12 lg:py-16">
      <div className="w-full flex w-full flex-col lg:flex-row items-center lg:items-end justify-between gap-12 pointer-events-auto relative z-20">

        {/* Left: Typing Quote */}
        <div className="max-w-[480px] px-4 py-3">
          <p className="font-mono text-primary leading-relaxed text-base lg:text-lg uppercase tracking-wider">
            {Array.from("\"I don't just build tools;").map((char, index) => (
              <motion.span
                key={`l1-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.1, delay: 0.2 + index * 0.04 }}
                className="bg-surface/90 backdrop-blur-sm"
              >
                {char}
              </motion.span>
            ))}
            <br />
            {Array.from("I solve the business logic behind them.\"").map((char, index) => (
              <motion.span
                key={`l2-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.1, delay: 1.5 + index * 0.04 }}
                className="bg-surface/90 backdrop-blur-sm"
              >
                {char}
              </motion.span>
            ))}
          </p>
        </div>

        {/* Right: Live Log Widget */}
        <div className="w-full max-w-sm">
          <LiveThinkingWidget />
        </div>

      </div>
    </section>
  );
};