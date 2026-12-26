"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const GRID_X = Array.from({ length: 13 }, (_, i) => 100 + i * 117);
const RULER_TICKS = Array.from({ length: 43 }, (_, i) => 640 + i * 20);

// A path that draws itself; `delay` staggers the pieces. Dotted paths are revealed by a solid line drawing over them.
function Draw({ d, delay = 0, dash }: { d: string; delay?: number; dash?: string }) {
  const reduce = useReducedMotion();
  const id = `ds${useId().replace(/:/g, "")}`;
  const motionProps = {
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 1.8, delay: 0.3 + delay, ease: EASE },
  } as const;

  if (!dash) return <motion.path d={d} vectorEffect="non-scaling-stroke" {...motionProps} />;

  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
        <motion.path d={d} stroke="#fff" strokeOpacity="1" strokeWidth="24" {...motionProps} />
      </mask>
      <path d={d} vectorEffect="non-scaling-stroke" strokeDasharray={dash} mask={`url(#${id})`} />
    </>
  );
}

/**
 * Full-width, abstract design system: grid, color orbits, type specimen, bezier handles, radius arcs and a spacing ruler.
 * Lines draw themselves in, then a few marks keep moving.
 */
export function HeroDesignSystemBackdrop() {
  const reduce = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        stroke="#000"
        strokeOpacity="0.2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Layout grid */}
        <g strokeOpacity="0.1">
          {GRID_X.map((x, i) => (
            <Draw key={x} d={`M${x} 0 V900`} delay={i * 0.06} />
          ))}
          <Draw d="M0 150 H1600" delay={0.4} />
          <Draw d="M0 450 H1600" delay={0.5} />
          <Draw d="M0 750 H1600" delay={0.6} />
        </g>

        {/* Type specimen */}
        <motion.g
          animate={reduce ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.text
            x="620"
            y="760"
            fontSize="560"
            fontFamily="Georgia, serif"
            fill="none"
            strokeWidth="2"
            strokeDasharray="4000"
            initial={reduce ? false : { strokeDashoffset: 4000 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 3, delay: 0.6, ease: EASE }}
          >
            Aa
          </motion.text>
        </motion.g>

        {/* Color orbits */}
        <g>
          <Draw d="M1180 150 a150 150 0 1 0 300 0 a150 150 0 1 0 -300 0" delay={0.5} />
          <Draw d="M1230 150 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0" delay={0.7} />
          <Draw d="M1280 150 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0" delay={0.9} />
          <Draw d="M1010 330 a120 120 0 1 0 240 0 a120 120 0 1 0 -240 0" delay={1.0} />
          <Draw d="M1330 420 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0" delay={1.1} />
        </g>

        {/* Bezier curve with handles */}
        <g>
          <Draw d="M640 800 C820 520 1040 960 1260 660" delay={1.2} />
          <Draw d="M640 800 L760 600 M1260 660 L1140 840" delay={1.5} dash="2 9" />
          <Draw d="M632 792 h16 v16 h-16 Z M1252 652 h16 v16 h-16 Z" delay={1.4} />
          <Draw d="M753 600 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M1133 840 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" delay={1.6} />
        </g>

        {/* Components, reduced to shapes */}
        <g>
          <Draw d="M1000 720 h160 a32 32 0 0 1 0 64 h-160 a32 32 0 0 1 0 -64" delay={1.4} />
          <Draw d="M1200 720 h90 a32 32 0 0 1 0 64 h-90 a32 32 0 0 1 0 -64" delay={1.5} />
          <Draw d="M1350 752 m-32 0 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0 M1334 752 H1366 M1350 736 V768" delay={1.6} />
          <Draw d="M1430 716 h110 a18 18 0 0 1 18 18 v36 a18 18 0 0 1 -18 18 h-110 a18 18 0 0 1 -18 -18 v-36 a18 18 0 0 1 18 -18" delay={1.7} />
        </g>

        {/* Corner radius study */}
        <g>
          <Draw d="M1560 560 V540 a20 20 0 0 0 -20 -20 H1520" delay={1.8} />
          <Draw d="M1560 590 V540 a50 50 0 0 0 -50 -50 H1470" delay={1.9} />
        </g>

        {/* Spacing ruler */}
        <g>
          <Draw d="M640 70 H1480" delay={1.0} />
          {RULER_TICKS.map((x, i) => (
            <Draw key={x} d={`M${x} 70 v${i % 5 === 0 ? 24 : 12}`} delay={1.0 + i * 0.015} />
          ))}
          {!reduce && (
            <rect x="640" y="62" width="80" height="16" rx="3" fill="#000" fillOpacity="0" stroke="none">
              {/* Appears only once the ruler has finished drawing, then glides across */}
              <animate attributeName="fill-opacity" values="0;0.12" dur="0.4s" begin="3.6s" fill="freeze" />
              <animate attributeName="x" values="640;1400" dur="3.5s" begin="3.6s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" />
            </rect>
          )}
        </g>

        {/* Registration marks */}
        <g>
          <Draw d="M40 70 H80 M60 50 V90" delay={0.2} />
          <Draw d="M1520 830 H1560 M1540 810 V850" delay={0.2} />
        </g>
      </svg>
    </div>
  );
}
