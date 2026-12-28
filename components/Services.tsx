"use client";

import { useT } from "@/components/Locale";
import { SectionLabel } from "@/components/SectionLabel";
import { DotCircle } from "@/components/DotCircle";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Draw } from "@/components/WhatIDo";

const services = [
  {
    title: "Design with a trained eye",
    tagline: "Taste you can see.",
    description:
      "A trained eye for the details people feel but rarely name: spacing, rhythm, hierarchy and contrast. Every choice has a reason, so the result feels considered and looks right on every screen, accessible from the start. AI helps me explore directions faster, but the taste and the final call stay mine.",
  },
  {
    title: "Code with precision",
    tagline: "Joinery that holds.",
    description:
      "Clean, fast code that another developer could take over without a rewrite. Next.js, React or WordPress, chosen for the job. AI speeds up the routine parts, and everything is reviewed before it ships.",
  },
  {
    title: "Both ends",
    tagline: "One pair of hands, nothing lost.",
    description:
      "The person who designs it also builds it, so what you approve is exactly what ships. Optimised from day one, so it loads fast on any device.",
  },
] as const;

// drawn like the "what i do" icons: thin lines on a 160×120 board; `loop` lists the ones that keep redrawing
const LINE_ICONS = {
  // an eye
  design: {
    loop: [1, 2],
    lines: [
      "M10 60 C35 26 60 16 80 16 C100 16 125 26 150 60 C125 94 100 104 80 104 C60 104 35 94 10 60 Z",
      "M80 36 a24 24 0 1 0 0 48 a24 24 0 1 0 0 -48",
      "M80 51 a9 9 0 1 0 0 18 a9 9 0 1 0 0 -18",
    ],
  },
  // a code window
  code: {
    loop: [2, 4, 3],
    lines: [
      "M16 10 H144 A6 6 0 0 1 150 16 V104 A6 6 0 0 1 144 110 H16 A6 6 0 0 1 10 104 V16 A6 6 0 0 1 16 10 Z",
      "M10 28 H150",
      "M57 52 L38 69 L57 86",
      "M103 52 L122 69 L103 86",
      "M89 48 L71 90",
    ],
  },
  // a design frame and a code frame, overlapping
  both: {
    loop: [2, 3],
    lines: [
      "M10 14 H98 V80 H10 Z",
      "M62 44 H150 V108 H62 Z",
      "M24 30 H62 M24 41 H48",
      "M110 63 L126 76 L110 89",
    ],
  },
} satisfies Record<string, { loop: number[]; lines: string[] }>;

function LineIcon({ name, className }: { name: keyof typeof LINE_ICONS; className: string }) {
  const { lines, loop } = LINE_ICONS[name];
  return (
    <svg
      viewBox="0 0 160 120"
      preserveAspectRatio="xMinYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`text-accent-salmon ${className}`}
      aria-hidden="true"
    >
      {lines.map((d, i) => (
        <Draw key={i} d={d} i={i} loop={(loop as number[]).indexOf(i)} />
      ))}
    </svg>
  );
}

function ServicesSection() {
  const t = useT();
  return (
    <section
      id="services"
      className="relative z-10 w-screen max-w-[100vw] left-1/2 -translate-x-1/2 rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2 bg-black text-white py-24 lg:py-32"
    >
      <div className="page-width">
        <div className="grid grid-cols-12 gap-4 lg:gap-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="col-span-12 lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between min-h-[280px]"
        >
          <SectionLabel className="font-mono text-[13px] rtl:text-[15px] font-normal tracking-[0.16em] text-white">
            {t("craft")}<DotCircle size={16} gap={1.7} dot={0.6} className="ms-3 relative -top-px inline-block align-middle text-accent-salmon" />
          </SectionLabel>
          <h2 className="font-[family-name:var(--font-heading)] text-5xl lg:text-6xl font-normal tracking-normal leading-[1.02] text-white rtl:font-[family-name:var(--font-karantina)] rtl:text-[3.6rem] rtl:lg:text-[3.6rem] rtl:font-bold rtl:tracking-normal rtl:leading-[0.98]">
            {t("The")}{" "}
            <span className="text-accent-salmon">{t("craft")}</span>
            <br />
            {t("behind")}
            <br />
            {t("the")}{" "}
            <span className="text-accent-salmon">{t("work")}</span>
          </h2>
        </motion.div>

        {/* Featured — Design */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          whileHover={{ scale: 1.01 }}
          className="col-span-12 lg:col-span-7 bg-services-card p-8 lg:p-10 flex flex-col justify-between min-h-[280px] cursor-pointer group"
        >
          <LineIcon name="design" className="h-24 w-32" />
          <div>
            <h3 className="text-3xl lg:text-4xl font-semibold tracking-tight text-white mb-2">
              {t(services[0].title)}
            </h3>
            <p className="text-accent-salmon text-base mb-3">{t(services[0].tagline)}</p>
            <p className="text-services-muted text-sm leading-relaxed max-w-lg">
              {t(services[0].description)}
            </p>
          </div>
        </motion.div>

        {/* Code */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
          className="col-span-12 md:col-span-6 lg:col-span-4 bg-services-card p-8 flex flex-col justify-between min-h-[260px] cursor-pointer group"
        >
          <LineIcon name="code" className="h-20 w-28" />
          <div>
            <h3 className="text-2xl lg:text-3xl font-semibold tracking-tight text-white mb-2">
              {t(services[1].title)}
            </h3>
            <p className="text-accent-salmon text-sm mb-2">{t(services[1].tagline)}</p>
            <p className="text-services-muted text-sm lg:text-xs leading-relaxed">
              {t(services[1].description)}
            </p>
          </div>
        </motion.div>

        {/* Both ends */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
          className="col-span-12 md:col-span-6 lg:col-span-4 bg-services-card p-8 flex flex-col justify-between min-h-[260px] cursor-pointer group"
        >
          <LineIcon name="both" className="h-20 w-28" />
          <div>
            <h3 className="text-2xl lg:text-3xl font-semibold tracking-tight text-white mb-2">
              {t(services[2].title)}
            </h3>
            <p className="text-accent-salmon text-sm mb-2">{t(services[2].tagline)}</p>
            <p className="text-services-muted text-sm lg:text-xs leading-relaxed">
              {t(services[2].description)}
            </p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          className="col-span-12 lg:col-span-4 bg-accent-salmon p-8 flex flex-col justify-between min-h-[260px] cursor-pointer group"
        >
          <a href="#contact" className="flex flex-col justify-between h-full min-h-[220px]">
            <motion.div
              whileHover={{ x: 4, y: -4 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="self-end rtl:-scale-x-100"
            >
              <ArrowUpRight className="w-8 h-8 text-black" strokeWidth={1.5} />
            </motion.div>
            <div>
              <h3 className="text-2xl lg:text-3xl font-semibold tracking-tight text-black mb-2">
                {t("Let's work together")}
              </h3>
              <p className="text-black text-sm">
                {t("Have a project in mind? I'd love to hear about it.")}
              </p>
            </div>
          </a>
        </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Required by `lib/home-sections.ts` — do not remove. */
export const Services = ServicesSection;
