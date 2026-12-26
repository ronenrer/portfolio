"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

// A path that draws itself; `delay` staggers the pieces. Dotted paths are revealed by a solid line drawing over them.
function Draw({ d, delay = 0, dash }: { d: string; delay?: number; dash?: string }) {
  const reduce = useReducedMotion();
  const id = `pl${useId().replace(/:/g, "")}`;
  const motionProps = {
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 1.4, delay: 0.3 + delay, ease: EASE },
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

function Label({ x, y, delay, children, rotate }: { x: number; y: number; delay: number; children: string; rotate?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.text
      x={x}
      y={y}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 + delay }}
    >
      {children}
    </motion.text>
  );
}

const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  r ? `M${x + r} ${y} H${x + w - r} a${r} ${r} 0 0 1 ${r} ${r} V${y + h - r} a${r} ${r} 0 0 1 ${-r} ${r} H${x + r} a${r} ${r} 0 0 1 ${-r} ${-r} V${y + r} a${r} ${r} 0 0 1 ${r} ${-r}` : `M${x} ${y} h${w} v${h} h${-w} Z`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;
const arrow = (x1: number, y1: number, x2: number, y2: number) => {
  const horizontal = y1 === y2;
  const head = horizontal ? `M${x2 - 9} ${y2 - 6} L${x2} ${y2} L${x2 - 9} ${y2 + 6}` : `M${x2 - 6} ${y2 - 9} L${x2} ${y2} L${x2 + 6} ${y2 - 9}`;
  return `M${x1} ${y1} L${x2} ${y2} ${head}`;
};

// A small wireframe thumbnail: frame, header, image, text lines, button
function thumb(x: number, y: number, variant: number) {
  const parts = [rect(x, y, 120, 210, 14), `M${x + 12} ${y + 20} H${x + 108}`];
  if (variant === 0) parts.push(rect(x + 12, y + 34, 96, 70, 6), `M${x + 12} ${y + 34} L${x + 108} ${y + 104} M${x + 108} ${y + 34} L${x + 12} ${y + 104}`);
  if (variant === 1) parts.push(rect(x + 12, y + 34, 44, 44, 6), rect(x + 64, y + 34, 44, 44, 6), rect(x + 12, y + 86, 44, 44, 6), rect(x + 64, y + 86, 44, 44, 6));
  if (variant === 2) parts.push(`M${x + 12} ${y + 104} V${y + 70} H${x + 28} V${y + 104} M${x + 40} ${y + 104} V${y + 46} H${x + 56} V${y + 104} M${x + 68} ${y + 104} V${y + 84} H${x + 84} V${y + 104} M${x + 96} ${y + 104} V${y + 56} H${x + 112} V${y + 104}`);
  parts.push(`M${x + 12} ${y + 140} H${x + 100} M${x + 12} ${y + 156} H${x + 70}`, rect(x + 12, y + 176, 96, 22, 11));
  return parts.join(" ");
}

/**
 * A planning sheet drawn in line behind the hero: sitemap, sticky notes, user flow with wireframes,
 * a checklist, a backlog column and a timeline. Everything draws itself in once.
 */
export function HeroPlanningBackdrop() {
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
        {/* Ruled sheet */}
        <g strokeOpacity="0.08">
          {[150, 300, 450, 600, 750].map((y, i) => (
            <Draw key={y} d={`M0 ${y} H1600`} delay={i * 0.08} />
          ))}
          <Draw d="M540 0 V900" delay={0.2} />
        </g>

        {/* Sitemap */}
        <g>
          <Draw d={rect(700, 44, 120, 40, 8)} delay={0.2} />
          <Draw d="M760 84 V112 M615 112 H1035 M615 112 V140 M755 112 V140 M895 112 V140 M1035 112 V140" delay={0.4} />
          <Draw d={[615, 755, 895, 1035].map((x) => rect(x - 55, 140, 110, 40, 8)).join(" ")} delay={0.6} />
          <Draw d="M755 180 V200 M705 200 H805 M705 200 V222 M805 200 V222 M895 180 V222" delay={0.9} />
          <Draw d={[rect(665, 222, 80, 28, 6), rect(765, 222, 80, 28, 6), rect(855, 222, 80, 28, 6)].join(" ")} delay={1.1} />
        </g>

        {/* Sticky notes */}
        <g>
          <Draw d="M1180 40 H1310 V148 L1288 170 H1180 Z M1288 170 V148 H1310 M1196 70 H1290 M1196 92 H1270 M1196 114 H1280" delay={0.8} />
          <Draw d="M1340 70 H1470 V178 L1448 200 H1340 Z M1448 200 V178 H1470 M1356 100 H1450 M1356 122 H1420" delay={1.0} />
        </g>

        {/* User flow: three wireframes and a decision */}
        <g>
          <Draw d={thumb(590, 330, 0)} delay={0.9} />
          <Draw d={thumb(800, 380, 1)} delay={1.2} />
          <Draw d={arrow(716, 435, 794, 435)} delay={1.8} />
          <Draw d={arrow(926, 485, 972, 485)} delay={2.1} />
          <Draw d="M1012 440 L1052 485 L1012 530 L972 485 Z" delay={2.2} />
          <Draw d={arrow(1012, 530, 1012, 590)} delay={2.5} />
          <Draw d={circle(600, 312, 14)} delay={1.5} />
          <Draw d={circle(810, 362, 14)} delay={1.8} />
          <Draw d={circle(1012, 420, 14)} delay={2.3} />
          <Draw d="M596 312 L600 308 V318 M805 357 q4 -4 8 0 t-8 10 h9" delay={1.9} />
        </g>

        {/* Checklist */}
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <Draw d={rect(590, 590 + i * 36, 22, 22, 5)} delay={2 + i * 0.15} />
              <Draw d={`M630 ${601 + i * 36} H${i % 2 ? 760 : 820}`} delay={2.1 + i * 0.15} />
            </g>
          ))}
          <Draw d="M595 601 L601 608 L610 594 M595 637 L601 644 L610 630" delay={2.9} />
        </g>

        {/* Timeline */}
        <g>
          <Draw d="M590 800 H1100" delay={2.2} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Draw key={i} d={`M${590 + i * 128} 792 V808`} delay={2.3 + i * 0.1} />
          ))}
          <Draw d={rect(590, 818, 190, 22, 11)} delay={2.5} />
          <Draw d={rect(700, 848, 250, 22, 11)} delay={2.7} />
          <Draw d="M1010 816 l12 12 l-12 12 l-12 -12 Z" delay={3.0} />
        </g>

        {/* Backlog column, partly off the right edge */}
        <g>
          <Draw d="M1456 250 V860" delay={1.4} />
          <Draw d={[rect(1478, 270, 150, 70, 8), rect(1478, 356, 150, 70, 8), rect(1478, 442, 150, 70, 8)].join(" ")} delay={1.6} />
          <Draw d="M1494 292 H1580 M1494 312 H1550 M1494 378 H1580 M1494 398 H1540 M1494 464 H1570" delay={2.0} />
          <Draw d={circle(1600, 540, 20)} delay={2.4} />
        </g>

        {/* Crop marks */}
        <g>
          <Draw d="M40 70 H80 M60 50 V90" delay={0.2} />
          <Draw d="M1520 850 H1560 M1540 830 V870" delay={0.2} />
        </g>

        <g
          fill="#000"
          fillOpacity="0.2"
          stroke="none"
          fontFamily="ui-monospace, Menlo, monospace"
          fontSize="15"
          letterSpacing="3"
        >
          <Label x={560} y={34} delay={0.6}>SITEMAP</Label>
          <Label x={1180} y={30} delay={1.0}>NOTES</Label>
          <Label x={590} y={322} delay={1.4}>FLOW</Label>
          <Label x={590} y={578} delay={2.0}>TO DO</Label>
          <Label x={590} y={786} delay={2.4}>WEEK 1–4</Label>
          <Label x={1478} y={246} delay={1.6}>BACKLOG</Label>
        </g>
      </svg>
    </div>
  );
}
