"use client";

import { useIsRtl, useT } from "@/components/Locale";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, easeInOut, motion, useMotionValue, useReducedMotion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { TitleAnimation } from "@/components/TitleAnimation";
import { portfolioAssets } from "@/lib/portfolio-assets";
import "./work-cards.css";

export type StackProject = {
  title: string;
  /** the kind of project, shown above the tag in the work list */
  kind?: string;
  tag: string;
  bg: string;
  /** the card's background turns from `bg` into this while the work heading scrolls out of view */
  bgTo?: string;
  fg: string;
  /** the paragraph's own colour, when it should differ from `fg` */
  textColor?: string;
  description: string;
  /** background of the zoomed-screen dialog; the card's own colour when not set */
  zoomBg?: string;
  href?: string;
  images: Img[];
};

type Img = { src: string; he?: string; group?: Img[]; rounded?: boolean; webp1x?: string; webp2x?: string; alt: string; narrow?: boolean; only?: "desktop" | "mobile"; scroll?: { header: string; body: string; bottom?: string } };

export const PROJECTS: StackProject[] = [
  {
    title: "Boosty",
    kind: "SaaS Platform",
    tag: "App UX/UI · Product Website",
    bg: "#b9d2d6",
    fg: "#121212",
    description:
      "The UI and UX of Boosty's product: the home page that explains what it does, and the app screens themselves, the dashboard, product pages and tasks table, shaped so a busy franchise workflow stays clear and quick to use.\n\nBehind the scenes I also built the minisites for Boosty's franchise clients, each a focused site that gives a branch what it needs.",
    href: "https://boosty.ai/",
    images: [
      { src: "/assets/boosty-hero.webp", alt: "Boosty home page" },
      { src: "/assets/boosty-1.webp", alt: "Boosty system, seven worlds" },
      { src: "/assets/boosty-2.webp", alt: "Boosty exceptions that go unnoticed" },
      { src: "/assets/boosty-4.webp", alt: "Boosty stats, testimonials and clients" },
      {
        src: portfolioAssets.boostiPage1.fallback,
        webp1x: portfolioAssets.boostiPage1.webp1x,
        webp2x: portfolioAssets.boostiPage1.webp2x,
        alt: "Boosty dashboard",
      },
      {
        src: portfolioAssets.boostiPage3.fallback,
        webp1x: portfolioAssets.boostiPage3.webp1x,
        webp2x: portfolioAssets.boostiPage3.webp2x,
        alt: "Boosty product page",
      },
      {
        src: portfolioAssets.boostiPage5.fallback,
        webp1x: portfolioAssets.boostiPage5.webp1x,
        webp2x: portfolioAssets.boostiPage5.webp2x,
        alt: "Boosty tasks table",
      },
      { src: "/assets/mobile/boosty/boosty-mobile-1.webp", alt: "Boosty app on mobile, overview", only: "mobile" },
      { src: "/assets/mobile/boosty/boosty-mobile-2.webp", alt: "Boosty app on mobile, tasks and updates", only: "mobile" },
      { src: "/assets/mobile/boosty/boosty-mobile-3.webp", alt: "Boosty app on mobile, insights", only: "mobile" },
      { src: "/assets/mobile/boosty/boosty-mobile-4.webp", alt: "Boosty app on mobile, sales breakdown", only: "mobile" },
      { src: "/assets/mobile/boosty/boosty-mobile-5.webp", alt: "Boosty app on mobile, tasks", only: "mobile" },
    ],
  },
  {
    title: "Regulus",
    kind: "Corporate Website",
    tag: "Design Language · WordPress",
    bg: "#78cc82",
    fg: "#121212",
    description:
      "I created Regulus's design language and built its company website end to end on WordPress.\nThe site carries the message across six desktop screens, with a full mobile version designed alongside.",
    href: "https://regulus.com",
    images: [
      { src: "/assets/regulus-s1.webp", alt: "Regulus website, screen 1", only: "desktop" },
      { src: "/assets/regulus-s2.webp", alt: "Regulus website, screen 2", only: "desktop" },
      { src: "/assets/regulus-s3.webp", alt: "Regulus website, screen 3", only: "desktop" },
      { src: "/assets/regulus-s4.webp", alt: "Regulus website, screen 4", only: "desktop" },
      { src: "/assets/regulus-s7.webp", alt: "Regulus website, screen 7", only: "desktop" },
      { src: "/assets/regulus-s6.webp", alt: "Regulus website, screen 6", only: "desktop" },
      { src: "/assets/mobile/regulus/regulus-m1.webp", alt: "Regulus website on mobile, screen 1", only: "mobile" },
      { src: "/assets/mobile/regulus/regulus-m2.webp", alt: "Regulus website on mobile, screen 2", only: "mobile" },
      { src: "/assets/mobile/regulus/regulus-m3.webp", alt: "Regulus website on mobile, screen 3", only: "mobile" },
      { src: "/assets/mobile/regulus/regulus-m4.webp", alt: "Regulus website on mobile, screen 4", only: "mobile" },
      { src: "/assets/mobile/regulus/regulus-m5.webp", alt: "Regulus website on mobile, screen 5", only: "mobile" },
    ],
  },
  {
    title: "A.C.I",
    kind: "Crafts & Industry",
    tag: "Design · Development · WordPress Multisite",
    bg: "#ec6a5d",
    fg: "#121212",
    description:
      "A new design language with bold colours and typography that gives the old website of the national organization representing crafts and industry in Israel a modern look, designed and developed on WordPress.\nA professional library, the sectors it represents, and the organization's history and vision come together in one clear structure, with a mobile version that keeps it all within reach.\nA multisite dashboard for the sector members' minisites turns it into a large-scale WordPress website.",
    href: "https://aci.org.il",
    images: [
      { src: "/assets/union-crafts-2.webp", alt: "Union of Crafts and Industry website" },
      { src: "/assets/union-crafts-3.webp", alt: "Union of Crafts and Industry website, professional library and sectors" },
      { src: "/assets/union-crafts-4.webp", alt: "Union of Crafts and Industry website, about page" },
      { src: "/assets/union-crafts-5.webp", alt: "Union of Crafts and Industry website, history and vision" },
      { src: "/assets/mobile/aci/aci-mobile-1.webp", alt: "Union of Crafts and Industry on mobile, home page", only: "mobile" },
      { src: "/assets/mobile/aci/aci-mobile-2.webp", alt: "Union of Crafts and Industry on mobile, professional library", only: "mobile" },
      { src: "/assets/mobile/aci/aci-mobile-3.webp", alt: "Union of Crafts and Industry on mobile, about page", only: "mobile" },
      { src: "/assets/mobile/aci/aci-mobile-4.webp", alt: "Union of Crafts and Industry on mobile, join us and footer", only: "mobile" },
    ],
  },
  {
    title: "Amutat Yam",
    kind: "Association Website",
    tag: "Design · Advanced Development · Integrations",
    bg: "#1b2f74",
    fg: "#f6f1ea",
    description:
      "A website for the naval veterans' association: events, culture and learning, news and magazine, and the history that holds the community together.\n\nI built it end to end on WordPress, including member login synced in real time with the association's CRM through an API, members-only areas and categories, many content areas, a digital magazine, a shop, online donations, a custom editing interface and a complex content migration carried out with the help of AI.",
    href: "https://amutayam.org.il",
    images: [
      { src: "/assets/heil-hayam-1.webp", alt: "Amutat Yam website, home page" },
      { src: "/assets/heil-hayam-2.webp", alt: "Amutat Yam website, news and magazine" },
      { src: "/assets/heil-hayam-3.webp", alt: "Amutat Yam website, horizons and join us" },
      { src: "/assets/heil-hayam-4.webp", alt: "Amutat Yam website, historical background" },
      { src: "/assets/mobile/amutat-yam/amutat-yam-mobile-1.webp", alt: "Amutat Yam website on mobile, home page", only: "mobile" },
      { src: "/assets/mobile/amutat-yam/amutat-yam-mobile-2.webp", alt: "Amutat Yam website on mobile, history and founding", only: "mobile" },
      { src: "/assets/mobile/amutat-yam/amutat-yam-mobile-3.webp", alt: "Amutat Yam website on mobile, upcoming events", only: "mobile" },
      { src: "/assets/mobile/amutat-yam/amutat-yam-mobile-4.webp", alt: "Amutat Yam website on mobile, the founders", only: "mobile" },
      { src: "/assets/mobile/amutat-yam/amutat-yam-mobile-5.webp", alt: "Amutat Yam website on mobile, timeline and memorial video", only: "mobile" },
    ],
  },
  {
    title: "Alma",
    kind: "Community Platform",
    tag: "Design · Frontend · WordPress",
    bg: "#1f1f1f",
    fg: "#f6f1ea",
    description:
      "A website for Alma, a home for Hebrew culture that runs courses, fellowship programs and public events.\n\nThe work began with sessions with the association's team and an in-depth process on the different parts of its activity, to decide what the site needs to convey.\nThe design then gives learning, culture and the story of the community each their own page, with a clear way in for every visitor, from the events calendar and course listings to donations and the newsletter, in one visual language on desktop and on mobile.",
    href: "https://alma.org.il/",
    images: [
      { src: "/assets/alma-0.webp", alt: "Alma website, home page" },
      { src: "/assets/alma-learning-full.webp", alt: "Alma website, learning page" },
      { src: "/assets/alma-about-full.webp", alt: "Alma website, about page" },
      { src: "/assets/alma-culture-full.webp", alt: "Alma website, culture page" },
      { src: portfolioAssets.almaMobile, alt: "Alma on mobile", narrow: true, only: "mobile" },
      { src: "/assets/mobile/alma/alma-mobile-2.webp", alt: "Alma on mobile, learning at Alma", only: "mobile" },
      { src: "/assets/mobile/alma/alma-mobile-3.webp", alt: "Alma on mobile, culture update page", only: "mobile" },
      { src: "/assets/mobile/alma/alma-mobile-4.webp", alt: "Alma on mobile, learning page header", only: "mobile" },
    ],
  },
  {
    title: "Pilates Nachmani",
    kind: "Business Website",
    tag: "Website Design",
    bg: "#d98e7e",
    fg: "#1f1a18",
    description:
      "A website for a popular Pilates studio in the heart of Tel Aviv. A quiet palette and clean typography carry the studio's calm and minimalist vibe, and keep the focus on the movement.\nThe design is built around one clear step, booking a first session. It presents the classes and training courses, the six ways to work together, and the professional track and instructor courses, and leaves part of the convincing to student testimonials.",
    href: "https://pilatestelaviv.co.il/",
    images: [
      { src: "/assets/pilates-1.webp", alt: "Pilates Nachmani website, home page" },
      { src: "/assets/pilates-2.webp", alt: "Pilates Nachmani website, first session and six ways to work together" },
      { src: "/assets/pilates-3.webp", alt: "Pilates Nachmani website, professional track and instructor courses" },
      { src: "/assets/pilates-4.webp", alt: "Pilates Nachmani website, student testimonials" },
      { src: "/assets/mobile/pilates-nachmani/pilates-mobile-1.webp", alt: "Pilates Nachmani website on mobile, home page", only: "mobile" },
      { src: "/assets/mobile/pilates-nachmani/pilates-mobile-2.webp", alt: "Pilates Nachmani website on mobile, personal intro session", only: "mobile" },
      { src: "/assets/mobile/pilates-nachmani/pilates-mobile-3.webp", alt: "Pilates Nachmani website on mobile, online course lesson", only: "mobile" },
      { src: "/assets/mobile/pilates-nachmani/pilates-mobile-4.webp", alt: "Pilates Nachmani website on mobile, course lessons list", only: "mobile" },
    ],
  },
  {
    title: "Floe",
    kind: "Pilot Project",
    tag: "Product Design & Development",
    bg: "#d5f5ef",
    fg: "#0f5f58",
    textColor: "#1a1a1a",
    zoomBg: "#0e4f49",
    description:
      "A pilot project: a multilingual family budget app, designed and built end to end, from the first sketch and brand to an installable web app that works.\n\nLogging an expense takes a few words by voice or text. It is sorted into categories and subcategories, with the payment method recognised from what you say. Recurring income and expenses and credit-card charge dates feed a monthly cash-flow forecast, so the family sees what is left before the month ends.\n\nBank and credit-card activity syncs in automatically every day: clear card purchases are recorded on their own, and anything uncertain waits in a pending list for approval, with a flag on entries that look like duplicates of what was typed by hand. Payment emails are picked up the same way, with push notifications to the phone. Households let each family keep its own account.",
    images: [
      {
        src: "/assets/floe-5.webp",
        alt: "Floe app, the main screen with surplus, spending and income",
        group: [
          { src: "/assets/floe-5.webp", he: "/assets/floe-5-he.webp", alt: "Floe app, the main screen: surplus, spending, income, forecast and latest transactions", rounded: true },
          { src: "/assets/floe-1.webp", he: "/assets/floe-1-he.webp", alt: "Floe app, latest transactions and expected transactions with the next card charge", rounded: true },
          { src: "/assets/floe-2.webp", he: "/assets/floe-2-he.webp", alt: "Floe app, adding a transaction by voice or text, with category, payment method and date", rounded: true },
        ],
      },
      {
        src: "/assets/floe-3.webp",
        alt: "Floe app, budget editor, expected payments and settings",
        group: [
          { src: "/assets/floe-7.webp", he: "/assets/floe-7-he.webp", alt: "Floe app, recurring income and expenses recorded automatically each month", rounded: true },
          { src: "/assets/floe-8.webp", he: "/assets/floe-8-he.webp", alt: "Floe app, a category compared with previous months", rounded: true },
          { src: "/assets/floe-9.webp", he: "/assets/floe-9-he.webp", alt: "Floe app, the spending breakdown with a chart", rounded: true },
        ],
      },
    ],
  },
];

// Scroll length (in screens) of each card-to-card transition, and of the final fade-out.
// A longer transition = slower, smoother slide + scale.
// Per card (in screens of scroll): the next card slides in over SLIDE, and before that the card's own
// content scrolls (PAN), so a card is only covered once its inner scroll is finished.
const STEP = 2.2;
const SLIDE = 1;
export const PAN = STEP - SLIDE;
export const OUTRO = PAN + 0.8;

/** True on a phone-sized screen (below the md breakpoint). */
function useIsPhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 47.99rem)");
    const set = () => setPhone(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return phone;
}

function Pic({ image, onPick, zoomable, className = "block w-full" }: { image: Img; onPick?: (i: Img) => void; zoomable?: boolean; className?: string }) {
  const rtl = useIsRtl();
  if (image.scroll) {
    // A phone screen that scrolls inside its own frame: sticky header, tall body, and the reminder bubbles
    // and add button pinned over the bottom
    return (
      <div
        className={`${className} relative overflow-hidden bg-white shadow-xl rounded-[10px]`}
        style={{ aspectRatio: "780 / 1688" }}
      >
        <div
          className="absolute inset-0 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-label={image.alt}
          tabIndex={0}
        >
          <img src={image.scroll.header} alt="" draggable={false} className="sticky top-0 z-10 block h-auto w-full" />
          <img src={image.scroll.body} alt={image.alt} draggable={false} className="block h-auto w-full" />
        </div>
        {image.scroll.bottom && (
          <img src={image.scroll.bottom} alt="" draggable={false} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 block h-auto w-full" />
        )}
      </div>
    );
  }
  return (
    <picture
      className={`${className} ${
        image.only === "desktop" ? "hidden md:block" : image.only === "mobile" ? "md:hidden" : ""
      }`}
    >
      {image.webp1x && image.webp2x && <source type="image/webp" srcSet={`${image.webp1x} 1x, ${image.webp2x} 2x`} />}
      <img
        src={rtl && image.he ? image.he : image.src}
        alt={image.alt}
        draggable={false}
        onClick={onPick ? () => onPick(image) : undefined}
        className={`block h-auto w-full shadow-xl rounded-[10px] ${zoomable ? "md:cursor-zoom-in" : ""}`}
      />
    </picture>
  );
}

function Column({ images, onPick, zoomable }: { images: Img[]; onPick?: (i: Img) => void; zoomable?: boolean }) {
  return (
    <>
      {images.map((image) =>
        image.group ? (
          // A slide made of several screens, side by side (on mobile these projects use the swipe row in ScrollShot)
          <div key={image.src} className="mx-auto grid w-full grid-cols-3 gap-5">
            {image.group.map((g) => (
              <Pic key={g.src} image={g} onPick={onPick} zoomable={zoomable} />
            ))}
          </div>
        ) : (
          <Pic
            key={image.src}
            image={image}
            onPick={onPick}
            zoomable={zoomable}
            className={image.narrow ? "mx-auto block w-[40%]" : "block w-full"}
          />
        ),
      )}
    </>
  );
}

/** A frame that pans its stack of images vertically with the card's scroll progress. */
function PanFrame({
  images,
  pan,
  reduce,
  className,
  onPick,
  zoomable,
}: {
  images: Img[];
  pan: MotionValue<number>;
  reduce: boolean;
  className: string;
  onPick?: (i: Img) => void;
  zoomable?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const col = useRef<HTMLDivElement>(null);
  const version = useMotionValue(0);
  // How far the column has to travel: the whole stack scrolls as one page, at an even pace,
  // with no pause or snap between slides.
  const travel = useRef(0);
  const y = useTransform([pan, version], ([p]: number[]) =>
    reduce ? 0 : -Math.min(1, Math.max(0, p)) * travel.current,
  );

  useEffect(() => {
    const measure = () => {
      if (!col.current) return;
      travel.current = Math.max(0, col.current.offsetHeight - (frame.current?.clientHeight ?? 0));
      version.set(version.get() + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (frame.current) ro.observe(frame.current);
    if (col.current) ro.observe(col.current);
    return () => ro.disconnect();
  }, [version]);

  return (
    <div ref={frame} className={className}>
      <motion.div ref={col} style={{ y, willChange: "transform" }} className="relative flex flex-col gap-3">
        <Column images={images} onPick={onPick} zoomable={zoomable} />
      </motion.div>
    </div>
  );
}

/** Mobile: every project's gallery is a row you swipe sideways, one picture after another, snapping into place. */
function SwipeRow({ slides, phones, onPick }: { slides: Img[]; phones: boolean; onPick?: (i: Img) => void }) {
  return (
    <div
      dir="ltr"
      className="swipe-row -mx-[var(--pad)] flex w-[calc(100%+2*var(--pad))] snap-x snap-mandatory items-start gap-3 overflow-x-auto overflow-y-hidden px-[var(--pad)] pb-2 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      style={{ scrollPaddingInline: "var(--pad)", touchAction: "pan-x pan-y" }}
    >
      {slides.map((g) => (
        <div key={g.src} className={`snap-start shrink-0 ${phones ? "w-[62vw] max-w-[16rem]" : "max-h-[26rem] w-[82%] overflow-hidden rounded-[10px]"}`}>
          <Pic image={g} onPick={onPick} className="block w-full" />
        </div>
      ))}
    </div>
  );
}

export function ScrollShot({
  images,
  progress,
  index,
  total,
  reduce,
  zoomed,
  setZoomed,
  bg,
  zoomBg,
}: {
  bg: MotionValue<string>;
  zoomBg?: string;
  images: Img[];
  zoomed: boolean;
  setZoomed: (z: boolean) => void;
  progress: MotionValue<number>;
  index: number;
  total: number;
  reduce: boolean;
}) {
  const R = (total - 1) * STEP + OUTRO;
  const from = (index * STEP) / R;
  const to = (index * STEP + PAN) / R;
  // eased, so the screens start and stop gently as the card scrolls through them
  const pan = useTransform(progress, [from, to], [0, 1], { clamp: true, ease: easeInOut });

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoomed(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed, setZoomed]);

  // Projects made of phone screens (image groups) swipe sideways on mobile
  const phones = images.some((i) => i.group) ? images.flatMap((i) => i.group ?? []) : null;
  // every picture of the project, one after another, for the swipe row on a phone
  // a project with pictures made for phones (only: "mobile") swipes those alone; the others swipe their desktop pictures
  const madeForPhone = images.filter((i) => i.only === "mobile");
  const slides = madeForPhone.length
    ? madeForPhone
    : images.flatMap((i) => i.group ?? [i]).filter((i) => i.only !== "desktop");
  // A project made of separate phone screens zooms one screen at a time; the others zoom the whole panning frame
  const [zoomImg, setZoomImg] = useState<Img | null>(null);
  const rtl = useIsRtl();

  return (
    <>
      <SwipeRow
        slides={slides}
        phones={!!phones || madeForPhone.length > 0}
      />
      <PanFrame
        images={images}
        pan={pan}
        reduce={reduce}
        zoomable
        // Zoom is for wide screens only: the phone swipe row has none.
        onPick={(img) => {
          setZoomImg(phones?.some((p) => p.src === img.src) ? img : null);
          setZoomed(true);
        }}
        className="hidden w-full [clip-path:inset(0_-4rem)] md:block md:h-full"
      />
      <AnimatePresence>
        {zoomed && (
          // Fills the card's content area below the title (the grid is the positioned ancestor); a project of phone screens
          // (.shot[data-phones] is positioned) fills only the gallery cell, so the text beside it stays visible. It
          // keeps scrolling vertically with the card, just larger.
          <motion.div
            key="zoom"
            role="dialog"
            onClick={() => setZoomed(false)}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 cursor-zoom-out p-2 md:absolute md:p-3"
            style={{ background: zoomBg ?? bg }}
          >
            {zoomImg ? (
              <img src={rtl && zoomImg.he ? zoomImg.he : zoomImg.src} alt={zoomImg.alt} draggable={false} className="mx-auto block h-full w-auto max-w-full rounded-[10px] object-contain shadow-xl" />
            ) : (
              <PanFrame images={images} pan={pan} reduce={reduce} className="h-full w-full [clip-path:inset(0_-4rem)]" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Panel({
  project,
  index,
  total,
  progress,
  headingOut,
  reduce,
  nav,
}: {
  /** steps to the next or previous project, or back to the project list */
  nav?: { step: (dir: number) => void; close: () => void };
  project: StackProject;
  headingOut: MotionValue<number>;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const t = useT();
  const phone = useIsPhone();
  const flat = reduce;
  const [zoomed, setZoomed] = useState(false);
  const last = index === total - 1;
  const R = (total - 1) * STEP + OUTRO; // total scroll length in screens
  // this card slides up over the previous one during [ index*STEP - SLIDE, index*STEP ], after that card has finished its inner scroll
  const inStart = Math.max(0, index * STEP - SLIDE) / R;
  const inEnd = Math.max(1e-6, index * STEP) / R;
  const slideY = useTransform(progress, [inStart, inEnd], ["100%", "0%"]);
  // and is scaled/tilted back while the next one slides over it (the last one while it fades)
  const a = (index * STEP + PAN) / R;
  const b = last ? 1 : ((index + 1) * STEP) / R;
  const bg = useTransform(headingOut, [0, 1], [project.bg, project.bgTo ?? project.bg]);
  const scale = useTransform(progress, [a, b], [1, last ? 0.82 : 0.88]);
  // on its way out a card tilts back; in the project view it also blurs
  const fx = !!nav; // project view (v4, he)
  const first = true;
  const keys = first ? [a, b] : [inStart, inEnd, a, b];
  const pick = (inV: number, outV: number) => (first ? [0, outV] : [inV, 0, 0, outV]);
  const rotateX = useTransform(progress, keys, pick(16, 16));
  const rotate = useTransform(progress, keys, pick(3.2, 3.2));
  const blurPx = useTransform(progress, keys, pick(0, last || !fx ? 0 : 5));
  const blur = useTransform(blurPx, (v) => `blur(${v}px)`);
  // Once the next card has slid fully over this one, this card is hidden so it can't peek out around
  // the edges of the full-screen card above it. The last card is handled by the group fade.
  const fadeFrom = Math.max(a, b - 0.3 / R);
  const cardOpacity = useTransform(progress, [fadeFrom, b], [1, 0]);

  return (
    <motion.div
      className="card-slot"
      // in the project view a click on the page around the card closes it, like the close button
      onClick={nav ? (e) => e.target === e.currentTarget && nav.close() : undefined}
      style={{
        y: index === 0 ? "0%" : slideY,
        opacity: last ? 1 : cardOpacity,
        perspective: 1200,
        willChange: "transform",
      }}
    >
      <motion.div
        style={{
          background: bg,
          ["--card-bg" as string]: bg,
          color: project.fg,
          // as the next card slides over, this one scales back, tips and blurs, as on a wide screen. On a phone it does not
          // turn sideways: the card is full width, and a turn would push its corner past the edge of the screen.
          scale: flat ? 1 : scale,
          rotateX: flat ? 0 : rotateX,
          rotate: flat || phone ? 0 : rotate,
          filter: flat ? "none" : blur,
          transformOrigin: "50% 100%",
          willChange: "transform",
        }}
        className="card"
        data-zoomed={zoomed || undefined}
        data-long={t(project.title).length > 18 || undefined}
      >
        <div className="head">
          <div className="head-end">
            {nav && (
              <nav className="work-nav" aria-label="Projects">
                <button type="button" onClick={() => nav.step(-1)} disabled={index === 0} aria-label="Previous project">
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
                </button>
                <button type="button" onClick={() => nav.step(1)} disabled={last} aria-label="Next project">
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
                </button>
                <button type="button" onClick={nav.close} aria-label={t("All projects")} title={t("All projects")}>
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </nav>
            )}
          </div>
        </div>

        <div className="body">
          <div className="text">
            <div>
              <p className="label">
                {t(project.tag)}
              </p>
              <h3>{t(project.title)}</h3>
            </div>
            <div>
              {(() => {
                // the first paragraph reads a step heavier than the rest
                const text = t(project.description);
                const cut = text.indexOf("\n");
                return (
                  <p style={project.textColor ? { color: project.textColor } : undefined}>
                    <span className={cut > 0 ? "lead lead-gap" : "lead"}>{cut > 0 ? text.slice(0, cut) : text}</span>
                    {cut > 0 ? text.slice(cut).replace(/^\n+/, "") : ""}
                  </p>
                );
              })()}
              {project.href && (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="label"
                >
                  {t("Visit site")} <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </div>

          <div className="shot" data-phones={project.images.some((i) => i.group) || undefined}>
            <ScrollShot
              images={project.images}
              progress={progress}
              index={index}
              total={total}
              reduce={reduce}
              zoomed={zoomed}
              setZoomed={setZoomed}
              bg={bg}
              zoomBg={project.zoomBg}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * The pinned stack of project cards. `compact` shows the cards at once and `startAt` scrolls to that project on mount, which is how
 * the project list (WorkAccordion) opens it; `onClose` then adds a bar to step between projects or go back to the list.
 */
export function ProjectsStack({ compact, startAt = 0, onClose, onReady }: { onProjectClick?: unknown; compact?: boolean; startAt?: number; onClose?: (index: number) => void; onReady?: () => void } = {}) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // 0 as the heading starts to leave the top of the screen, 1 once it has gone
  const headingRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: headingOut } = useScroll({ target: headingRef, offset: ["start start", "end start"] });

  const R = (PROJECTS.length - 1) * STEP + OUTRO;
  // After the cards have faded there is one more screen of scrolling: the next section rises up
  // into place during it (it is pulled under the stack with a negative margin), so it lands at the top
  // as soon as the work has faded out, with no dead space and no overlap.
  const TAIL = 0.6;
  const scaled = useTransform(scrollYProgress, (v) => Math.min(1, (v * (R + TAIL)) / R));
  // Smooth out stepped wheel/trackpad scrolling so the transforms glide.
  const progress = useSpring(scaled, { stiffness: 140, damping: 26, mass: 0.4, restDelta: 0.0001 });

  const fadeStart = ((PROJECTS.length - 1) * STEP + PAN + 0.2) / R;
  const groupOpacity = useTransform(progress, [fadeStart, 1], [1, 0]);
  const groupPointer = useTransform(progress, (v) => (v > 0.98 ? "none" : "auto"));
  // The cards ride up from the bottom edge only once the title has finished, whether it was scrolled in or replayed after a menu jump
  const titleDone = useMotionValue(0);
  const [entered, setEntered] = useState(!!compact);
  useMotionValueEvent(titleDone, "change", (v) => {
    if (compact) return; // opened from the project list: the cards are there from the start
    if (v >= 0.97) setEntered(true);
    else if (v < 0.6) setEntered(false); // the title has gone back out, so the cards go and come in again next time
  });
  const replayIn = useMotionValue(reduce || compact ? 1 : 0);
  const replayY = useTransform(replayIn, [0, 1], ["100vh", "0vh"]);
  useEffect(() => {
    if (reduce) return;
    if (!entered) {
      replayIn.set(0);
      return;
    }
    const c = animate(replayIn, 1, { duration: 0.9, ease: [0.33, 0, 0.2, 1] });
    return () => c.stop();
  }, [entered, reduce, replayIn]);

  // On a phone, opened from the list, the cards change only with the arrows: dragging or wheeling the page does nothing
  // (the arrows still move it, and a card that is taller than the screen scrolls inside itself)
  const onPhone = useIsPhone();
  useEffect(() => {
    if (!compact || !onPhone) return;
    const stop = (e: Event) => {
      const card = (e.target as Element | null)?.closest?.(".card");
      if (card && card.scrollHeight > card.clientHeight + 1) return;
      e.preventDefault();
    };
    document.addEventListener("touchmove", stop, { passive: false });
    document.addEventListener("wheel", stop, { passive: false });
    return () => {
      document.removeEventListener("touchmove", stop);
      document.removeEventListener("wheel", stop);
    };
  }, [compact, onPhone]);

  // opened from the list: the stack stays hidden until the page has landed on the chosen project (the veil covers it), so no other card
  // and no half-way position is ever seen
  const [ready, setReady] = useState(!compact);
  const landed = useRef<(() => void) | null>(null);
  // tells the list the cards are showing, so the colour that covered the swap can fade away over them and not over an empty page
  const readyCb = useRef(onReady);
  useEffect(() => {
    readyCb.current = onReady;
  });
  useEffect(() => {
    if (compact && ready) readyCb.current?.();
  }, [compact, ready]);
  const stackTop = () => (ref.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
  // the arrows move the page with an ease in and out, not the browser's even-paced smooth scroll
  const glide = useRef<ReturnType<typeof animate> | null>(null);
  // The scroll-linked progress is measured by the library, which may take the screen's height differently from the page (a phone's toolbar);
  // after landing, read the progress it reports and move the page by what is missing, so card i lies exactly in place
  const settle = (i: number) => {
    const want = (i * STEP) / (R + TAIL);
    let tries = 0;
    const fix = () => {
      const box = ref.current;
      if (!box || tries++ > 8) {
        landed.current?.();
        landed.current = null;
        return;
      }
      const err = want - scrollYProgress.get();
      if (Math.abs(err) < 0.00008) {
        landed.current?.();
        landed.current = null;
        return;
      }
      const travel = box.offsetHeight - window.innerHeight;
      window.scrollTo({ top: window.scrollY + err * travel, behavior: "instant" });
      requestAnimationFrame(() => requestAnimationFrame(fix));
    };
    requestAnimationFrame(() => requestAnimationFrame(fix));
  };
  const goTo = (i: number, instant?: boolean) => {
    // the stack's height is in vh, a phone's innerHeight shrinks and grows with its toolbar: aim by the stack's own height, so the error does not pile up card after card
    const box = ref.current;
    const travel = box ? box.offsetHeight - window.innerHeight : 0;
    const to = box ? stackTop() + ((i * STEP) / (R + TAIL)) * travel : stackTop() + i * STEP * window.innerHeight;
    glide.current?.stop();
    if (instant || reduce) {
      window.scrollTo({ top: to, behavior: "instant" });
      settle(i);
      return;
    }
    const from = window.scrollY;
    glide.current = animate(from, to, {
      duration: Math.min(1.6, 0.7 + Math.abs(to - from) / window.innerHeight / 3),
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
      onComplete: () => settle(i),
    });
  };
  useEffect(() => () => glide.current?.stop(), []);
  useEffect(() => {
    if (!compact) return;
    // the list has just been replaced by the stack: land on the chosen project
    landed.current = () => {
      // the page has settled: put the spring exactly there too, or the cards would still glide the last few pixels once they show
      progress.jump(scaled.get());
      setReady(true);
    };
    const safety = window.setTimeout(() => setReady(true), 700);
    const id = requestAnimationFrame(() => {
      goTo(startAt, true);
      // the library only reads the new scroll position on the next scroll event; until then `scaled` still says 0 and the spring
      // would pull the stack back through the first cards (a flash of another project), so tell it where the page now is
      scrollYProgress.set((startAt * STEP) / (R + TAIL));
      // the spring that smooths the scroll starts at 0, so without this it would glide through every card before it
      progress.jump((startAt * STEP) / R);
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(safety);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section id="work" className="relative left-1/2 flex w-screen max-w-[100vw] -translate-x-1/2 flex-col bg-[#f2f2f0] rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2">
      <div ref={headingRef} className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2 px-6 pb-12 pt-20 text-[#121212] md:px-12 md:pb-20 md:pt-32">
        <TitleAnimation
          progressOut={titleDone}
          className="mx-auto max-w-4xl text-center text-4xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl"
          parts={[
            { text: t("Different clients.") },
            { text: "\n" },
            { text: t("Same obsession with details."), className: "accent text-brand" },
          ]}
        />
      </div>
      <motion.section
        ref={ref}
        id="work-stack"
        style={{ opacity: groupOpacity, pointerEvents: groupPointer, visibility: ready ? "visible" : "hidden", height: `${(R + TAIL + 1) * 100}vh` }}
        className="relative left-1/2 z-30 -mb-[100lvh] w-screen max-w-[100vw] -translate-x-1/2 rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2"
      >
        <motion.div style={{ y: replayY }} className="sticky top-0 h-[100lvh] overflow-hidden">
          {PROJECTS.map((p, i) => (
            <Panel
              key={p.title}
              project={p}
              index={i}
              total={PROJECTS.length}
              progress={progress}
              headingOut={headingOut}
              reduce={reduce}
              nav={onClose ? { step: (d) => goTo(i + d), close: () => onClose(i) } : undefined}
            />
          ))}
        </motion.div>
      </motion.section>
    </section>
  );
}
