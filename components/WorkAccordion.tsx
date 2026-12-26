"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useT } from "@/components/Locale";
import { TitleAnimation } from "@/components/TitleAnimation";
import { PROJECTS, ProjectsStack } from "@/components/ProjectsStack";
import "./work-accordion.css";

/** `hex` laid over the page grey at `amount`, which is what the hovered bar looks like */
function tint(hex: string, amount: number) {
  const grey = [242, 242, 240];
  const c = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  return `rgb(${c.map((v, i) => Math.round(grey[i] + (v - grey[i]) * amount)).join(",")})`;
}

/**
 * An experiment: every project is listed as a bar, so the work can be scrolled past. Opening one swaps the list for the
 * usual pinned stack, landed on that project, with a bar to step to the next or previous project or go back to the list.
 */
export function WorkAccordion() {
  const t = useT();
  const reduce = !!useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  // the clicked bar grows into the card before the stack takes its place
  const [opening, setOpening] = useState<{ i: number; rect: DOMRect; fade: boolean } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  // the project to bring back into view once the list is showing again
  const back = useRef<number | null>(null);

  useEffect(() => {
    if (open !== null || back.current === null) return;
    const i = back.current;
    back.current = null;
    const bars = list.current?.children;
    const bar = bars?.[i] as HTMLElement | undefined;
    if (bar) window.scrollTo({ top: bar.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3, behavior: "instant" });
  }, [open]);

  const veil =
    opening &&
    typeof document !== "undefined" &&
    createPortal(
      <motion.div
        className="acc-veil"
        data-fade={opening.fade || undefined}
        initial={{ left: opening.rect.left, top: opening.rect.top, width: opening.rect.width, height: opening.rect.height, background: tint(PROJECTS[opening.i].bg, 0.22) }}
        animate={{ left: 48, top: 64, width: document.documentElement.clientWidth - 96, height: window.innerHeight - 128, background: PROJECTS[opening.i].bg }}
        transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (opening.fade) return;
          // the stack is mounted under the veil, which then fades away
          setOpen(opening.i);
          setOpening({ ...opening, fade: true });
          window.setTimeout(() => setOpening(null), 450);
        }}
      />,
      document.body,
    );

  // the veil sits at the same place in the tree whichever of the two is showing, so it is not mounted afresh by the swap
  const stack =
    open !== null ? (
      <div className="acc-enter">
        <ProjectsStack compact startAt={open} onClose={(i) => { back.current = i; setOpen(null); }} />
      </div>
    ) : null;

  const listing = (
    <section id="work" className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 bg-[#f2f2f0] rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2">
      <div className="px-6 pb-12 pt-20 text-[#121212] md:px-12 md:pb-20 md:pt-32">
        <TitleAnimation
          className="mx-auto max-w-4xl text-center text-4xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl"
          parts={[
            { text: t("Different clients.") },
            { text: "\n" },
            { text: t("Same obsession with details."), className: "accent text-brand" },
          ]}
        />
      </div>
      <div ref={list} className="acc">
        {PROJECTS.map((p, i) => (
          <motion.button
            key={p.title}
            type="button"
            className="acc-bar"
            style={{ ["--c" as string]: p.bg, ["--fg" as string]: p.fg }}
            onClick={(e) => {
              if (reduce) return setOpen(i);
              setOpening({
                i,
                rect: e.currentTarget.getBoundingClientRect(),
                fade: false,
              });
            }}
            initial={reduce ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.05 }}
          >
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            <div className="info">
              <h3>{t(p.title)}</h3>
              {/* opens on hover */}
              <div className="desc">
                <p>{t(p.description)}</p>
              </div>
            </div>
            <p className="label tags">{t(p.tag)}</p>
            {/* a tile in the project's colour, with the top of its first screen peeking up from the bottom edge; it rises on hover */}
            <div className="tile" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0].group?.[0].src ?? p.images[0].src} alt="" draggable={false} loading="lazy" />
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );

  return (
    <>
      {stack ?? listing}
      {veil}
    </>
  );
}
