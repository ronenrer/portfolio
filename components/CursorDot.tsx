"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "./cursor-dot.css";

/** What the dot stands in for: anything that reacts to the pointer, and the project list. */
const HOVERABLE = 'a[href], button:not(:disabled), [role="button"], select, summary, label[for], #work .acc';

/** The menu keeps its own pointer. */
const MENU = "[data-site-menu]";

/** The colour behind an element: the first ancestor with a solid background, as [r, g, b]. */
function backdrop(el: Element): [number, number, number] {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const m = getComputedStyle(n).backgroundColor.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/);
    if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) return [+m[1], +m[2], +m[3]];
  }
  return [246, 241, 234];
}

/** The dot turns white where red would vanish: on dark backgrounds, and on the brand red itself. */
function needsLight([r, g, b]: [number, number, number]) {
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const nearBrand = Math.hypot(r - 244, g - 81, b - 81) < 70;
  return luma < 0.3 || nearBrand;
}

/** A soft dot in place of the arrow while the pointer is over a link, a button or the project list. */
export function CursorDot() {
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const x = useSpring(mx, { stiffness: 700, damping: 40, mass: 0.2 });
  const y = useSpring(my, { stiffness: 700, damping: 40, mass: 0.2 });
  const [on, setOn] = useState(false);
  const [light, setLight] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 48rem)").matches) return;
    let was = false;
    const move = (e: MouseEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      const over = e.target instanceof Element && !!e.target.closest(HOVERABLE) && !e.target.closest(MENU);
      if (over && !was) {
        // arriving: appear where the pointer is, not gliding in from where the dot was last
        x.jump(e.clientX);
        y.jump(e.clientY);
      }
      if (over && e.target instanceof Element) setLight(needsLight(backdrop(e.target)));
      if (over !== was) {
        was = over;
        setOn(over);
      }
    };
    const leave = () => {
      was = false;
      setOn(false);
    };
    document.addEventListener("mousemove", move);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      document.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [mx, my, x, y]);

  return <motion.div aria-hidden className="cursor-dot" data-on={on || undefined} data-tone={light ? "light" : undefined} style={{ x, y }} />;
}
