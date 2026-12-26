"use client";

import { useT } from "@/components/Locale";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { DotCircle } from "@/components/DotCircle";
import { STRATEGY_TAGS } from "@/lib/hero-copy";

const EASE = [0.22, 1, 0.36, 1] as const;
const STATEMENT = "One brief. One builder. No gaps. Design and code in one pair of hands, so nothing is lost on the way to launch.";
const LEAD = 6; // "One brief. One builder. No gaps." sits on a line of its own, smaller
// words set in the serif accent, separated by |
const ACCENT = "design|code|launch.";

function Word({
  word,
  index,
  total,
  progress,
  reduce,
  accent,
}: {
  accent: boolean;
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const start = (index / total) * 0.85;
  const opacity = useTransform(progress, [start, start + 0.12], [0.16, 1]);

  return (
    <motion.span
      style={reduce ? undefined : { opacity }}
      className={
        accent
          ? "accent text-[1.18em] leading-[0.8] tracking-tight text-brand"
          : undefined
      }
    >
      {word}
    </motion.span>
  );
}

export function Strategy() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const words = t(STATEMENT).split(" ");
  const accents = new Set(t(ACCENT).split("|"));

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "center 0.4"],
  });

  return (
    <section
      ref={ref}
      id="strategy"
      className="section pt-20 pb-10 md:pt-28 md:pb-14"
    >
      <div className="@container mx-auto grid max-w-4xl grid-cols-12 gap-y-10 md:gap-x-8">

        <h2 className="col-span-12 w-full text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.045em] text-primary sm:text-6xl lg:text-[9.2cqw]">
          {[words.slice(0, LEAD), words.slice(LEAD)].map((group, g) => (
            <span key={g} className={g === 0 ? "mb-[0.35em] block whitespace-nowrap text-[0.5em] leading-[1.1] tracking-[-0.03em]" : undefined}>
              {group.map((word, k) => {
                const i = g === 0 ? k : LEAD + k;
                return (
                  <span key={i}>
                    <Word accent={accents.has(word.toLowerCase())} word={word} index={i} total={words.length} progress={scrollYProgress} reduce={reduce} />
                    {i < words.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </span>
          ))}
        </h2>
      </div>

      <motion.ul
        className="mx-auto mt-14 flex w-full max-w-4xl flex-col font-mono text-[12px] rtl:text-[14px] uppercase leading-tight tracking-[0.07em] text-[#222222] xl:flex-row"
      >
        {STRATEGY_TAGS.map((item, i) => (
          <motion.li
            key={item}
            // each item drops into the bar from above, one after another
            initial={reduce ? false : { y: -70, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.22 }}
            className="flex items-center border-b border-[#222222]/15 bg-white px-[20px] py-[14px] last:border-b-0 xl:flex-1 xl:border-b-0 xl:border-s xl:first:border-s-0">
            <DotCircle size={30} className="me-3 hidden shrink-0 self-center text-brand xl:block" />
            <span>{t(item)}</span>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
