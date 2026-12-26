"use client";

import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { PORTRAIT_D, PORTRAIT_H, PORTRAIT_W } from "@/lib/portrait-path";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Line portrait behind the phone: the portrait is revealed top to bottom.
 * As the hero scrolls out (`exit` 0 → 1) it blurs and the reveal runs in reverse.
 */
export function HeroPhoneBackdrop({ exit }: { exit: MotionValue<number> }) {
  const reduceMotion = useReducedMotion();
  const filter = useTransform(exit, [0, 1], reduceMotion ? ["blur(0px)", "blur(0px)"] : ["blur(0px)", "blur(16px)"]);
  const exitHeight = useTransform(exit, [0, 1], reduceMotion ? [1280, 1280] : [1280, 0]);

  return (
    <motion.div
      style={{ filter }}
      className="pointer-events-none absolute -inset-x-16 -inset-y-12 z-0 sm:-inset-x-20 sm:-inset-y-16"
      aria-hidden="true"
    >
      <svg
        viewBox="-130 -90 1156 1280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute left-0 top-[-14%] h-[122%] w-auto -translate-x-[34%]"
      >
        <defs>
          <linearGradient id="portrait-fade-x" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.07" stopColor="#fff" />
            <stop offset="0.93" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id="portrait-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={PORTRAIT_W} height={PORTRAIT_H}>
            <rect width={PORTRAIT_W} height={PORTRAIT_H} fill="url(#portrait-fade-x)" />
          </mask>
          <clipPath id="portrait-reveal">
            <motion.rect
              x="-130"
              y="-90"
              width="1156"
              initial={reduceMotion ? false : { height: 0 }}
              animate={{ height: 1280 }}
              transition={{ duration: 2.6, delay: 0.35, ease: EASE }}
            />
          </clipPath>
          <clipPath id="portrait-exit">
            <motion.rect x="-130" y="-90" width="1156" style={{ height: exitHeight }} />
          </clipPath>
        </defs>

        <g clipPath="url(#portrait-exit)">
          <g clipPath="url(#portrait-reveal)">
            <g mask="url(#portrait-mask)">
              <path
                d={PORTRAIT_D}
                transform="rotate(6.5 430 480)"
                fill="black"
                fillRule="evenodd"
                fillOpacity="0.3"
              />
            </g>
          </g>
        </g>
      </svg>
    </motion.div>
  );
}
