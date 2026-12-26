"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function Approach() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Shift from white to a pale warm cream
  const backgroundColor = useTransform(
    scrollYProgress,
    [0.2, 0.8],
    ["#ffffff", "#FAF8F5"]
  );

  return (
    <motion.section
      ref={ref}
      style={{ backgroundColor }}
      id="approach"
      className="section py-32 mx-[-1.5rem] px-6 md:mx-[-3rem] md:px-12 lg:mx-[-5rem] lg:px-20 xl:mx-[-6rem] xl:px-24 mb-16"
    >
      <div className="max-w-4xl flex flex-col gap-16 py-10 md:py-16">
        <div>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4 block">The Approach</span>
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tighter text-primary uppercase leading-tight">
            Philosophy <br className="hidden md:block" /> & Execution
          </h2>
        </div>

        <div className="space-y-16">
          <p className="text-2xl md:text-3xl lg:text-4xl leading-tight font-medium tracking-tight text-primary">
            Code isn't just instruction; it's infrastructure. I believe in ruthless minimalism and absolute precision—writing clean, deterministic systems that scale predictably and never fail silently.
          </p>

          <p className="text-2xl md:text-3xl lg:text-4xl leading-tight font-medium tracking-tight text-primary">
            True "AI-readiness" isn't about slapping an API onto a legacy codebase. It requires structured data, zero-touch pipelines, and an architecture fundamentally designed to be orchestrated by non-human agents.
          </p>

          <p className="text-2xl md:text-3xl lg:text-4xl leading-tight font-medium tracking-tight text-primary">
            And above all: aesthetic is function. A tool that looks like an afterthought is treated like one. Whether it's Boosty or Regulus, a premium interface demands respect, clarifies intent, and elevates the entire user experience.
          </p>
        </div>
      </div>
    </motion.section>
  );
};