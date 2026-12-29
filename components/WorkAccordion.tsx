"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useT } from "@/components/Locale";
import { TitleAnimation } from "@/components/TitleAnimation";
import { PROJECTS, ProjectsStack } from "@/components/ProjectsStack";
import { BuiltSites } from "@/components/BuiltSites";
import "./work-accordion.css";

/** The project's first screen, stuck to the pointer while it is over the bar (a glide, not a snap). */
function Thumb({ src }: { src: string }) {
  const el = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 26, mass: 0.5 });
  const y = useSpring(my, { stiffness: 220, damping: 26, mass: 0.5 });

  useEffect(() => {
    const bar = el.current?.closest<HTMLElement>(".acc-bar");
    if (!bar) return;
    const place = (e: MouseEvent, jump: boolean) => {
      const r = bar.getBoundingClientRect();
      const w = el.current?.offsetWidth ?? 0;
      // beside the dot: to its right, or to its left when there is no room before the edge of the window
      const gap = 28;
      const fits = e.clientX + gap + w < window.innerWidth - 16;
      const nx = fits ? e.clientX - r.left + gap : e.clientX - r.left - gap - w;
      // its top edge sits 20px above the pointer, level with the top of the dot's ring
      const ny = e.clientY - r.top - 20;
      mx.set(nx);
      my.set(ny);
      if (jump) {
        x.jump(nx);
        y.jump(ny);
      }
    };
    const enter = (e: MouseEvent) => place(e, true);
    const move = (e: MouseEvent) => place(e, false);
    bar.addEventListener("mouseenter", enter);
    bar.addEventListener("mousemove", move);
    return () => {
      bar.removeEventListener("mouseenter", enter);
      bar.removeEventListener("mousemove", move);
    };
  }, [mx, my, x, y]);

  return (
    <motion.div ref={el} className="reel" aria-hidden style={{ x, y }}>
      <div className="reel-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" draggable={false} loading="lazy" />
      </div>
    </motion.div>
  );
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

  // where the colour comes to rest: exactly where the card will be (full width under the menu band on a phone)
  const endBox = (i: number) => {
    const w = document.documentElement.clientWidth;
    const h = window.innerHeight;
    const phone = w < 768;
    const [l, top, r, bottom] = phone ? [0, 55, 0, 0] : [48, 64, 48, 64];
    return { left: l, top, width: w - l - r, height: h - top - bottom, background: PROJECTS[i].bg };
  };

  const veil =
    opening &&
    typeof document !== "undefined" &&
    createPortal(
      <motion.div
        className="acc-veil"
        data-fade={opening.fade || undefined}
        initial={{ left: opening.rect.left, top: opening.rect.top, width: opening.rect.width, height: opening.rect.height, background: PROJECTS[opening.i].bg }}
        animate={endBox(opening.i)}
        transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (opening.fade) return;
          // the stack is mounted under the veil, which stays until the cards are in place (onReady) and only then fades away
          setOpen(opening.i);
        }}
      />,
      document.body,
    );

  // the veil sits at the same place in the tree whichever of the two is showing, so it is not mounted afresh by the swap
  const stack =
    open !== null ? (
      <div className="acc-enter">
        <ProjectsStack
          compact
          startAt={open}
          onClose={(i) => { back.current = i; setOpen(null); }}
          onReady={() => {
            setOpening((o) => (o && !o.fade ? { ...o, fade: true } : o));
            window.setTimeout(() => setOpening(null), 450);
          }}
        />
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
              setOpening({ i, rect: e.currentTarget.getBoundingClientRect(), fade: false });
            }}
            initial={reduce ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.05 }}
          >
            <div className="head">
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(p.title)}</h3>
              <p className="label tags">
                {p.kind && <span className="kind">{t(p.kind)}</span>}
                <span>{t(p.tag)}</span>
              </p>
            </div>
            <Thumb src={p.images[0].group?.[0].src ?? p.images[0].src} />
          </motion.button>
        ))}
      </div>
      <BuiltSites />
    </section>
  );

  return (
    <>
      {stack ?? listing}
      {veil}
    </>
  );
}
