"use client";

import { useEffect, useRef } from "react";

import { useIsRtl, useT } from "@/components/Locale";
import { SectionLabel } from "@/components/SectionLabel";
import { DotCircle } from "@/components/DotCircle";
import { useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { DotSwirlFlow } from "@/components/DotSwirlFlow";
import { TitleAnimation } from "@/components/TitleAnimation";

const EASE = [0.22, 1, 0.36, 1] as const;

type Segment = { t: string; accent?: boolean };

const PARAGRAPH: Segment[] = [
  { t: "Websites and apps are like " },
  { t: "carpentry", accent: true },
  { t: ". They take an " },
  { t: "eye", accent: true },
  { t: " for beauty, a mind for ideas, and the " },
  { t: "precision", accent: true },
  { t: " to make every joint hold, so what I build works every day and is " },
  { t: "built to last", accent: true },
  { t: "." },
];


function ApproachInner({ held }: { held?: MotionValue<number> }) {
  const t = useT();
  const rtl = useIsRtl();
  const reduce = useReducedMotion();
  const none = useMotionValue(0);
  // `held` is how many screens have been scrolled since this section was pinned at the top. The title
  // reveals first, then the sentence; the swirl rains in once the title is done and breaks up after the sentence.
  const h = held ?? none;
  const titleP = useTransform(h, [0.83, 1.38], [0, 1]);
  const sentenceP = useTransform(h, [1.19, 1.74], [0, 1]);
  const gateHeld = useTransform(h, [1.36, 1.4], [0, 1]);
  const gateScroll = useMotionValue(0);
  const gate = held ? gateHeld : gateScroll;
  // the swirl stays whole until the sentence has climbed to the top of the screen, then turns into dots
  const sentenceRow = useRef<HTMLDivElement>(null);
  const breakup = useMotionValue(0);
  useEffect(() => {
    if (reduce) return;
    const update = () => {
      const el = sentenceRow.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      breakup.set(Math.min(1, Math.max(0, (140 - top) / 180)));
      // the swirl starts raining in once the sentence has come well into view
      // after a menu jump the swirl waits for the wipe to end and for the section's own entrance
      const w = window as unknown as { __sectionReplayAt?: number };
      const since = performance.now() - (w.__sectionReplayAt ?? -1e9);
      const holding = document.documentElement.dataset.wipe !== undefined || since < 1000;
      gateScroll.set(!holding && top < window.innerHeight * 0.85 ? 1 : 0);
      if (holding) {
        clearTimeout(recheck);
        recheck = setTimeout(update, 150);
      }
    };
    let recheck: ReturnType<typeof setTimeout> | undefined;
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("section-jump", update);
    window.addEventListener("section-replay", update);
    return () => {
      clearTimeout(recheck);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("section-jump", update);
      window.removeEventListener("section-replay", update);
    };
  }, [breakup, gateScroll, reduce]);

  return (
    <div>
      <div className="mb-8">
        <SectionLabel className="font-mono text-[13px] rtl:text-[15px] font-normal tracking-[0.16em] text-muted">
          {t("the approach")}<DotCircle size={16} gap={1.7} dot={0.6} className="ms-3 relative -top-px inline-block align-middle text-brand" />
        </SectionLabel>
      </div>

      <TitleAnimation
        progress={held ? titleP : undefined}
        className="text-[3.25rem] font-semibold leading-[0.9] tracking-[-0.055em] text-primary sm:text-7xl lg:text-[7.5rem]"
        parts={[
          { text: t("Philosophy") },
          { text: "\n" },
          ...(rtl ? [] : [{ text: "&", className: "text-muted" }, { text: " " }]),
          {
            text: t("Execution"),
            className: "accent tracking-[-0.03em] text-brand",
          },
        ]}
      />

      <div ref={sentenceRow} className="mt-16 grid grid-cols-12 md:mt-24">
        <div className="pointer-events-none col-span-12 mb-8 self-start md:col-span-3 md:mb-0 md:pt-3">
          <DotSwirlFlow size={132} className="text-brand" breakup={breakup} gate={gate} />
        </div>
        <TitleAnimation
          as="p"
          progress={held ? sentenceP : undefined}
          className="col-span-12 text-2xl font-medium leading-[1.18] tracking-[-0.03em] text-primary md:col-span-9 md:col-start-4 md:text-4xl lg:text-[2.75rem]"
          parts={PARAGRAPH.map((seg) => ({
            text: t(seg.t),
            className: seg.accent
              ? "accent tracking-[-0.01em] text-brand"
              : undefined,
          }))}
        />
      </div>
    </div>
  );
}

/** Philosophy as a section of its own, on a full-width white band, after the work stack. */
export function ApproachSection() {
  return (
    <section
      id="approach"
      className="relative z-10 left-1/2 w-screen max-w-[100vw] -translate-x-1/2 rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2 bg-white py-24 md:py-36"
    >
      <div className="page-width">
        <ApproachInner />
      </div>
    </section>
  );
}
