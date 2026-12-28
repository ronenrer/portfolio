"use client";

import { useT } from "@/components/Locale";
import { SectionLabel } from "@/components/SectionLabel";
import { DotCircle } from "@/components/DotCircle";
import { useRef, useState, type ReactNode } from "react";
import { TitleAnimation } from "@/components/TitleAnimation";
import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const LOOP = 3.6; // seconds for one pass of the line that keeps animating

/**
 * One line of an icon. It draws in each time the icon scrolls into view and stays drawn;
 * the lines given a `loop` turn then keep drawing themselves in and out, one after another, while the icon is on screen.
 */
export function Draw({ d, i, loop = -1 }: { d: string; i: number; loop?: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGPathElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  if (reduce) return <path d={d} />;
  const start = 0.15 + i * 0.07;
  if (loop >= 0) {
    return (
      <motion.path
        ref={ref}
        d={d}
        initial={{ pathLength: 0 }}
        animate={inView ? { pathLength: [0, 1, 1, 0, 0] } : { pathLength: 0 }}
        transition={
          inView
            ? { duration: LOOP, times: [0, 0.3, 0.6, 0.85, 1], ease: EASE, repeat: Infinity, delay: start + 0.4 + loop * 0.55 }
            : { duration: 0 }
        }
      />
    );
  }
  return (
    <motion.path
      ref={ref}
      d={d}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: inView ? 1 : 0 }}
      transition={inView ? { duration: 1.1, ease: EASE, delay: start } : { duration: 0 }}
    />
  );
}


/** The two arrows of the support icon turn slowly around the check, as long as the icon is on screen. */
function Spin({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGGElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  if (reduce) return <g>{children}</g>;
  return (
    <motion.g
      ref={ref}
      style={{ transformOrigin: "80px 60px", transformBox: "view-box" }}
      animate={{ rotate: inView ? 360 : 0 }}
      transition={inView ? { duration: 10, ease: "linear", repeat: Infinity, delay: 1.6 } : { duration: 0 }}
    >
      {children}
    </motion.g>
  );
}

// which lines of each icon keep animating, in the order they take turns: the crossed picture box, the
// text lines and the button on the site; the card, form lines and button on the app; the check, with the arrows turning around it
const LOOP_LINES: Record<string, number[]> = { site: [6, 7, 8], app: [2, 3, 4], support: [4] };

const ICONS: Record<string, string[]> = {
  site: [
    "M16 10 H144 A6 6 0 0 1 150 16 V104 A6 6 0 0 1 144 110 H16 A6 6 0 0 1 10 104 V16 A6 6 0 0 1 16 10 Z",
    "M10 28 H150",
    "M22 19 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0",
    "M32 19 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0",
    "M42 19 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0",
    "M20 38 H88 V68 H20 Z",
    "M98 38 H140 V68 H98 Z M98 38 L140 68 M140 38 L98 68",
    "M20 78 H78 M20 87 H66 M20 96 H92",
    "M102 82 H140 V98 H102 Z",
  ],
  app: [
    "M62 6 H98 A10 10 0 0 1 108 16 V104 A10 10 0 0 1 98 114 H62 A10 10 0 0 1 52 104 V16 A10 10 0 0 1 62 6 Z",
    "M72 14 H88",
    "M60 26 H100 V52 H60 Z",
    "M60 62 H100 M60 71 H90",
    "M67 84 H93 A7 7 0 0 1 93 98 H67 A7 7 0 0 1 67 84 Z",
  ],
  support: [
    "M47.7 49.5 A34 34 0 0 1 112.3 49.5",
    "M116.4 40.4 L112.3 49.5 L103.7 44.5",
    "M112.3 70.5 A34 34 0 0 1 47.7 70.5",
    "M43.6 79.6 L47.7 70.5 L56.3 75.5",
    "M67 61 L76 70 L93 51",
  ],
};

const ROWS: { icon: keyof typeof ICONS; title: string; text: string }[] = [
  {
    icon: "site",
    title: "Websites & landing pages",
    text: "Clean, fast websites designed to win customers, and simple enough for you to update.",
  },
  {
    icon: "app",
    title: "Apps",
    text: "Web and mobile apps, designed and built end to end.",
  },
  {
    icon: "support",
    title: "Ongoing support",
    text: "I stay on after launch: updates, fixes and improvements on a simple monthly plan.",
  },
];

export function WhatIDo(): ReactNode {
  const t = useT();
  const reduce = useReducedMotion();
  // the rows fade in once the title's letters have all dropped in, and go again when the title goes back out
  const titleDone = useMotionValue(0);
  const [titleIn, setTitleIn] = useState(false);
  useMotionValueEvent(titleDone, "change", (v) => {
    if (v >= 0.97) setTitleIn(true);
    else if (v < 0.6) setTitleIn(false);
  });
  const rise = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: reduce || titleIn ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 0.8, ease: EASE, delay: titleIn ? delay : 0 },
  });

  return (
    <section id="what-i-do" className="section py-20 md:py-32">
      <div className="mb-8">
        <SectionLabel className="font-mono text-[13px] rtl:text-[15px] font-normal tracking-[0.16em] text-muted">
          {t("what i do")}<DotCircle size={16} gap={1.7} dot={0.6} className="ms-3 relative -top-px inline-block align-middle text-brand" />
        </SectionLabel>
      </div>

      <TitleAnimation
        progressOut={titleDone}
        className="max-w-4xl text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-primary sm:text-6xl lg:text-7xl"
        parts={[
          { text: t("Sites, apps and the support ") },
          {
            text: t("that keeps them running."),
            className: "accent text-brand",
          },
        ]}
      />

      <ul className="mt-16 md:mt-24">
        {ROWS.map((r, idx) => (
          <motion.li
            key={r.title}
            {...rise(0.12 * idx)}
            className="group grid grid-cols-1 items-center gap-6 border-t border-primary/80 py-8 transition-colors hover:border-brand md:grid-cols-12 md:gap-8 md:py-10"
          >
            <h3 className="text-2xl font-semibold tracking-[-0.03em] text-primary transition-colors group-hover:text-brand md:col-span-5 md:text-3xl">
              {t(r.title)}
            </h3>
            <p className="max-w-md text-base leading-relaxed text-muted md:col-span-4 md:text-lg">
              {t(r.text)}
            </p>
            <svg
              viewBox="0 0 160 120"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-24 w-32 text-primary transition-colors group-hover:text-brand md:col-span-3 md:ms-auto md:h-28 md:w-40"
              aria-hidden="true"
            >
              {r.icon === "support" ? (
                <>
                  <Spin>
                    {ICONS.support.slice(0, 4).map((d, i) => (
                      <Draw key={i} d={d} i={i} />
                    ))}
                  </Spin>
                  <Draw d={ICONS.support[4]} i={4} loop={0} />
                </>
              ) : (
                ICONS[r.icon].map((d, i) => (
                  <Draw key={i} d={d} i={i} loop={LOOP_LINES[r.icon].indexOf(i)} />
                ))
              )}
            </svg>
          </motion.li>
        ))}
        <li className="border-t border-primary/80" aria-hidden="true" />
      </ul>
    </section>
  );
}
