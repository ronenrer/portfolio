"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

type Part = { text: string; className?: string };

/**
 * Letter-by-letter title reveal (after olhalazarieva.com's "animation-title"),
 * driven by scroll: each clipped letter drops in from above one after another as
 * the title enters the screen, and rises back out when you scroll back up.
 */
function Letter({
  ch,
  index,
  total,
  progress,
  reduce,
}: {
  ch: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const w = 0.35; // share of the scroll range each letter takes
  const start = (index / Math.max(1, total - 1)) * (1 - w);
  const y = useTransform(progress, [start, start + w], ["-120%", "0%"]);
  return (
    <motion.span className="inline-block" style={{ y: reduce ? 0 : y, willChange: "transform" }}>
      {ch}
    </motion.span>
  );
}

export function TitleAnimation({
  parts,
  className = "",
  as = "h2",
  progress,
  progressOut,
}: {
  parts: Part[];
  className?: string;
  as?: "h2" | "p";
  /** Drive the reveal from this 0 to 1 value instead of the title's own position on the page (for a title held in place with sticky). */
  progress?: MotionValue<number>;
  /** Receives how far the reveal has got (0 to 1), so something else can wait for the title to finish. */
  progressOut?: MotionValue<number>;
}) {
  const Tag = as === "p" ? "p" : "h2";
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: rawProgress } = useScroll({ target: ref, offset: ["start 95%", "start 40%"] });
  // spring-smoothed so the letters glide instead of stepping with each wheel tick
  const smoothed = useSpring(progress ?? rawProgress, { stiffness: 120, damping: 26, mass: 0.35, restDelta: 0.0005 });
  // After a jump from the menu the title is already at the end of its scroll range, so the reveal is played
  // by the clock instead (the section is remounted right after the wipe, see lib/window-to.ts)
  const [replayFrom] = useState(() =>
    typeof window !== "undefined" && performance.now() - ((window as unknown as { __sectionReplayAt?: number }).__sectionReplayAt ?? -1e9) < 1500 ? 0 : 1,
  );
  const replay = useMotionValue(replayFrom);
  useEffect(() => {
    if (replay.get() < 1) {
      const c = animate(replay, 1, { duration: 1.5, ease: [0.22, 1, 0.36, 1] });
      return () => c.stop();
    }
  }, [replay]);
  const scrollYProgress = useTransform([smoothed, replay], ([a, b]) => Math.min(a as number, b as number));
  useEffect(() => {
    if (!progressOut) return;
    progressOut.set(scrollYProgress.get());
    return scrollYProgress.on("change", (v) => progressOut.set(v));
  }, [scrollYProgress, progressOut]);
  const total = parts.reduce((n, p) => n + (p.text === "\n" ? 0 : p.text.replace(/\s/g, "").length), 0);
  let n = 0;

  return (
    <Tag
      ref={ref as never}
      className={className}
      aria-label={parts.map((p) => (p.text === "\n" ? " " : p.text)).join("")}
    >
      {parts.map((part, pi) =>
        part.text === "\n" ? (
          <br key={pi} />
        ) : (
          part.text.split(/(\s+)/).map((word, wi) => {
            if (/^\s+$/.test(word)) return " ";
            if (!word) return null;
            return (
              <span
                key={`${pi}-${wi}`}
                aria-hidden
                // each letter is its own box, so a Latin word on a Hebrew page needs telling which way it reads
                dir={/[A-Za-z]/.test(word) ? "ltr" : undefined}
                className={`inline-block overflow-hidden align-bottom ${part.className ?? ""}`}
                // room around each letter, taken back with negative margins: tight line-height and negative tracking would otherwise clip the glyph's top and sides
                style={{ padding: "0.14em 0.1em 0.14em", margin: "-0.14em -0.1em -0.14em" }}
              >
                {[...word].map((ch, ci) => (
                  <Letter
                    key={ci}
                    ch={ch}
                    index={n++}
                    total={total}
                    progress={scrollYProgress}
                    reduce={reduce}
                  />
                ))}
              </span>
            );
          })
        )
      )}
    </Tag>
  );
}
