"use client";

import { useT } from "@/components/Locale";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, type MotionValue } from "framer-motion";
import { BoostyMorph } from "./BoostyMorph";
import { HeroChat } from "./HeroChat";

type Palette = { name: string; main: string; mainText: string; accent: string; accentText: string; paper: string; chip: string };

// The colors a project could wear; picking one repaints the design
const PALETTES: Palette[] = [
  { name: "Teal", main: "#0f5f58", mainText: "#f3eddf", accent: "#34d3c0", accentText: "#0f5f58", paper: "#f3eddf", chip: "#0f5f58" },
  { name: "Rose", main: "#d98e7e", mainText: "#1f1a18", accent: "#1f1a18", accentText: "#ffffff", paper: "#f8ece6", chip: "#d98e7e" },
  { name: "Navy", main: "#1b2f74", mainText: "#f6f1ea", accent: "#f45151", accentText: "#ffffff", paper: "#f6f1ea", chip: "#1b2f74" },
  { name: "Orange", main: "#f45b28", mainText: "#121212", accent: "#121212", accentText: "#ffffff", paper: "#fbe9e1", chip: "#f45b28" },
  { name: "Green", main: "#78cc82", mainText: "#121212", accent: "#121212", accentText: "#ffffff", paper: "#e9f6ea", chip: "#78cc82" },
];

// The loop: sketch, the design trying a few palettes, then the code behind it
// Short loop: sketch, the app in use (voice, then added), then three designed options (each in its own random color)
const STEP_STAGE = [0, 2, 2, 1, 1, 1];
const STEP_OPT = [0, 0, 0, 0, 1, 2];
const STEP_MS = [3000, 2600, 2100, 1100, 1100, 1900];
const STEPS = STEP_MS.length;
const DEFAULT_PICKS = [0, 2, 3];
function randomPicks(n: number): number[] {
  const pool = Array.from({ length: n }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}


// Three design options explore different layouts: the same pieces, rearranged
type Slot = { order: number; grow: number; w: string; self?: "flex-start" | "flex-end" };
const LAYOUTS: Record<string, [Slot, Slot, Slot]> = {
  header: [{ order: 0, grow: 1, w: "100%" }, { order: 0, grow: 1, w: "100%" }, { order: 4, grow: 1, w: "100%" }],
  title: [{ order: 1, grow: 1.3, w: "100%" }, { order: 2, grow: 2.2, w: "100%" }, { order: 0, grow: 1.6, w: "100%" }],
  image: [{ order: 2, grow: 4, w: "100%" }, { order: 3, grow: 3, w: "100%" }, { order: 1, grow: 3.4, w: "100%" }],
  text: [{ order: 3, grow: 1, w: "100%" }, { order: 1, grow: 1, w: "100%" }, { order: 2, grow: 1, w: "100%" }],
  button: [
    { order: 4, grow: 1.2, w: "66%", self: "flex-start" },
    { order: 4, grow: 1.2, w: "100%" },
    { order: 3, grow: 1.2, w: "50%", self: "flex-end" },
  ],
};

// Three design options differ in shape as well as color
const OPT_TITLE_RADIUS = [6, 0, 14];
const OPT_BUTTON_RADIUS = [999, 4, 10];

function useLiveClock() {
  const [time, setTime] = useState("9:41");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes().toString().padStart(2, "0");
      setTime(`${h}:${m}`);
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return time;
}

const STAGES = ["Sketch", "Design", "Use"] as const;
// The loop: sketch, then the app in use (voice, then added), then the designed options
const STAGE_ORDER = [0, 2, 1];

type Look = { bg: string; border: string; radius: number; text?: string; textColor?: string };
type Block = { id: string; className: string; look: (p: Palette, o: number) => [Look, Look, Look]; image?: boolean };

const INK = "#8a8a8a";
const CODE_BG = "#262626";
const CODE_BORDER = "#404040";
const NONE = "rgba(255,255,255,0)";
const BLOCKS: Block[] = [
  {
    id: "header",
    className: "min-h-0",
    look: () => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: "#ffffff", border: "#e5e0d2", radius: 8, text: "December 2026", textColor: "#1f2937" },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<MonthBar />", textColor: "#f45151" },
    ],
  },
  {
    id: "title",
    className: "min-h-0",
    look: (p, o) => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: p.main, border: p.main, radius: OPT_TITLE_RADIUS[o], text: "₪18,760 surplus", textColor: p.mainText },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<Surplus value={18760} />", textColor: "#f45151" },
    ],
  },
  {
    id: "image",
    className: "min-h-0",
    image: true,
    look: () => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: "#ffffff", border: "#e5e0d2", radius: 10 },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<BudgetBars />", textColor: "#6ee7b7" },
    ],
  },
  {
    id: "text",
    className: "min-h-0",
    look: () => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: "#fdf0d5", border: "#f0d9a8", radius: 8, text: "Housing: close to the budget", textColor: "#92400e" },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<Insight tone=\"warn\" />", textColor: "#a3a3a3" },
    ],
  },
  {
    id: "button",
    className: "min-h-0",
    look: (p, o) => [
      { bg: NONE, border: INK, radius: 12 },
      { bg: p.accent, border: p.accent, radius: OPT_BUTTON_RADIUS[o], text: "+ Add transaction", textColor: p.accentText },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<AddButton />", textColor: "#f45151" },
    ],
  },
];

// Loose, hand-drawn marks inside each sketched block (100x100 box, drawn dotted)
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;
// A loose doodle of the app, not boxes: arrows, a coin, a donut, progress bars, a speech bubble and a round button.
// Each block has its own drawing frame (viewBox) so circles stay round.
const SKETCH: Record<string, { vb: string; d: string[] }> = {
  header: { vb: "0 0 300 30", d: ["M18 7 L8 15 L18 23", "M282 7 L292 15 L282 23", "M105 15 H195", circle(248, 15, 6)] },
  title: { vb: "0 0 300 42", d: [circle(24, 21, 14), "M52 14 H96", "M52 28 H170", "M240 8 V34", "M229 21 H251", "M233 12 L247 30", "M247 12 L233 30"] },
  image: {
    vb: "0 0 300 130",
    d: [
      circle(58, 65, 46), circle(58, 65, 24), "M58 19 V41", "M58 89 V111", "M12 65 H34",
      "M130 24 H282 V40 H130 Z", "M130 32 H214",
      "M130 57 H282 V73 H130 Z", "M130 65 H250",
      "M130 90 H282 V106 H130 Z", "M130 98 H176",
    ],
  },
  text: { vb: "0 0 300 30", d: [circle(18, 15, 9), "M18 24 V28", "M42 10 H236", "M42 21 H180", "M262 6 L292 15 L262 24"] },
  button: { vb: "0 0 200 34", d: ["M8 17 H96", "M8 8 H60", circle(168, 17, 15), "M161 17 H175", "M168 10 V24"] },
};

/** The finished app in use: tap the red mic, say it out loud, and the transaction is added for you. */
function QuickAdd({ p, done }: { p: Palette; done: boolean }) {
  const t = useT();
  const reduce = useReducedMotion();
  const chips = ["Groceries", "Fuel", "Café"];
  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col items-center justify-between"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <p className="text-[8px] font-semibold uppercase tracking-wider text-neutral-400">
        {done ? t("New transaction") : t("Listening…")}
      </p>

      {done ? (
        <motion.div
          key="done"
          className="flex w-full flex-1 flex-col items-center justify-center gap-2"
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-[28px] font-semibold leading-none text-neutral-900">₪48</p>
          <div className="flex justify-center gap-1.5">
            {chips.map((c, i) => (
              <span
                key={c}
                className="rounded-full px-2.5 py-1 text-[9px] font-medium"
                style={i === 0 ? { background: p.main, color: p.mainText } : { background: "#ffffff", color: "#525252", border: "1px solid #e5e0d2" }}
              >
                {t(c)}
              </span>
            ))}
          </div>
          <div className="flex h-8 w-full items-center justify-center rounded-full bg-[#2f9e5b] text-[10px] font-semibold text-white">
            {`✓ ${t("Added")}`}
          </div>
          <p className="text-[8px] text-neutral-500">{t("₪18,712 surplus")}</p>
        </motion.div>
      ) : (
        <motion.div
          key="listening"
          className="flex w-full flex-1 flex-col items-center justify-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="relative flex h-16 w-16 items-center justify-center">
            {[0, 1].map((i) => (
              <span key={i} className="mic-ring absolute inset-0 rounded-full bg-[#e5322d]" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#e5322d] text-white shadow-md">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </span>
          </div>
          <div className="flex h-5 items-center gap-[3px]">
            {[0.5, 0.9, 0.6, 1, 0.55, 0.8, 0.45].map((h, i) => (
              <span
                key={i}
                className="mic-bar w-[3px] rounded-full bg-[#e5322d]"
                style={{ height: 20 * h, animationDelay: `${i * 0.09}s` }}
              />
            ))}
          </div>
          <p dir="auto" className="text-[10px] font-medium text-neutral-700">{t("“48 on groceries”")}</p>
        </motion.div>
      )}
    </motion.div>
  );
}

/** One idea that redraws itself: dashed sketch, the designed screen in a color you pick, then the finished app in use. */
function Morph({ onLoop }: { onLoop?: () => void }) {
  const t = useT();
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<number[]>(DEFAULT_PICKS);

  // New random colors after hydration, and again at the start of every loop
  useEffect(() => {
    const id = setTimeout(() => setPicks(randomPicks(PALETTES.length)), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      const next = (step + 1) % STEPS;
      // At the end of a loop the card fades out on its last screen: don't reset it, or the sketch flashes during the fade
      if (next === 0 && onLoop) {
        onLoop();
        return;
      }
      setStep(next);
      if (next === 0) setPicks(randomPicks(PALETTES.length));
    }, STEP_MS[step]);
    return () => clearTimeout(id);
  }, [step, onLoop]);

  const stage = STEP_STAGE[step];
  const opt = STEP_OPT[step];
  const palette = picks[opt];
  const active = palette;
  const p = PALETTES[active];
  const cardBg = ["#ffffff", p.paper, p.paper][stage];

  return (
    <>
    <article className="flex shrink-0 flex-col rounded-xl border border-neutral-200/80 bg-white p-3 shadow-sm">
      <p className="mb-2 text-[8px] font-semibold uppercase tracking-wider text-neutral-400">{t("Floe: sketch, use, design")}</p>
      <motion.div
        className="flex h-[16.5rem] shrink-0 flex-col overflow-hidden rounded-lg border border-neutral-200/80 p-2"
        animate={{ backgroundColor: cardBg }}
        transition={{ duration: 0.35 }}
      >
        {stage === 2 ? (
          <QuickAdd p={p} done={step === 2} />
        ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5" aria-hidden="true">
          {BLOCKS.map((b, i) => {
            const look = b.look(p, opt)[stage];
            return (
              <motion.div
                key={b.id}
                layout
                style={{
                  order: LAYOUTS[b.id][opt].order,
                  flexGrow: LAYOUTS[b.id][opt].grow,
                  flexBasis: 0,
                  width: LAYOUTS[b.id][opt].w,
                  alignSelf: LAYOUTS[b.id][opt].self,
                }}
                className={`relative flex items-center justify-center border border-solid ${stage === 0 ? "" : "overflow-hidden"} ${b.className}`}
                animate={{
                  backgroundColor: look.bg,
                  borderColor: stage === 0 ? NONE : look.border,
                  borderRadius: look.radius,
                  rotate: stage === 0 ? (i % 2 ? 0.6 : -0.6) : 0,
                }}
                transition={{ duration: 0.35, delay: i * 0.03 }}
              >
                {stage === 0 && (
                  <motion.div
                    className="pointer-events-none absolute inset-0"
                    initial={{ clipPath: "inset(0 100% 0 0)" }}
                    animate={{ clipPath: "inset(0 0% 0 0)" }}
                    transition={{ duration: 0.5, delay: 1.1 + i * 0.25, ease: "easeInOut" }}
                  >
                    <svg viewBox={SKETCH[b.id].vb} preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
                      <g fill="none" stroke={INK} strokeWidth="1.75" strokeLinecap="round" strokeDasharray="1 4.5">
                        {SKETCH[b.id].d.map((d) => (
                          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
                        ))}
                      </g>
                    </svg>
                  </motion.div>
                )}
                {b.image && (
                  <motion.div
                    className="absolute inset-0"
                    style={{ backgroundImage: "url(/assets/floe-5.webp)", backgroundSize: "cover", backgroundPosition: "50% 36%" }}
                    animate={{ opacity: stage === 1 ? 1 : 0 }}
                    transition={{ duration: 0.35 }}
                  />
                )}
                {look.text && (
                  <motion.span
                    key={`${b.id}-${stage}`}
                    dir="auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.25 }}
                    className={`relative truncate px-1.5 ${stage === 2 ? "font-[family-name:var(--font-spline-mono)] text-[8px]" : "text-[9px] font-medium"} ${stage === 1 && b.id === "title" ? "!text-[11px] !font-semibold" : ""}`}
                    style={{ color: look.textColor }}
                  >
                    {t(look.text)}
                  </motion.span>
                )}
              </motion.div>
            );
          })}
        </div>
        )}
      </motion.div>
    </article>

      <div className="flex shrink-0 items-center justify-between px-1 pb-1 pt-3">
        <div className="flex gap-3 text-[8px] uppercase tracking-wider">
          {STAGE_ORDER.map((i) => (
            <span key={STAGES[i]} className={i === stage ? "font-semibold text-neutral-900" : "text-neutral-400"}>
              {t(STAGES[i])}
              {i === 1 && stage === 1 ? ` ${opt + 1}/3` : ""}
            </span>
          ))}
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {PALETTES.map((pal, i) => (
            <span
              key={pal.name}
              className={`h-4 w-4 rounded-full border border-black/10 transition-transform duration-500 ${i === active && stage === 1 ? "scale-125 ring-2 ring-neutral-900 ring-offset-1" : ""}`}
              style={{ background: pal.chip }}
            />
          ))}
        </div>
      </div>
    </>
  );
}

type HeroPhoneProps = { scrollProgress?: MotionValue<number>; variant?: "floe" | "boosty" };

export function HeroPhoneMockup(props: HeroPhoneProps) {
  const time = useLiveClock();
  const reduce = useReducedMotion();
  // Preview the Boosty version with ?case=boosty (read after hydration, so no mismatch)
  const fromUrl = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("case"),
    () => null,
  );
  // With no ?case= in the address, the two stories take turns, one full loop each
  const [turn, setTurn] = useState<"floe" | "boosty">(props.variant ?? "floe");
  const variant = fromUrl === "boosty" || fromUrl === "floe" ? fromUrl : turn;
  const [loop, setLoop] = useState(0);
  const nextTurn = useCallback(() => {
    setTurn((t) => (t === "floe" ? "boosty" : "floe"));
    setLoop((l) => l + 1);
  }, []);

  return (
    <div className="relative w-full shrink-0">
      {/* Side buttons */}
      <span
        className="absolute -left-[2px] top-[16%] h-6 w-[2px] rounded-l bg-neutral-600"
        aria-hidden="true"
      />
      <span
        className="absolute -left-[3px] top-[26%] h-10 w-[3px] rounded-l bg-neutral-700"
        aria-hidden="true"
      />
      <span
        className="absolute -left-[3px] top-[39%] h-10 w-[3px] rounded-l bg-neutral-700"
        aria-hidden="true"
      />
      <span
        className="absolute -right-[3px] top-[32%] h-16 w-[3px] rounded-r bg-neutral-700"
        aria-hidden="true"
      />

      {/* Titanium-style frame */}
      <div className="relative flex aspect-[9/19] w-full flex-col rounded-[3rem] bg-gradient-to-b from-neutral-600 via-neutral-900 to-neutral-700 p-[7px] shadow-2xl shadow-black/40">
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2.5rem] border-[3px] border-black bg-neutral-100">
          {/* Dynamic Island */}
          <div
            className="absolute left-1/2 top-2 z-30 flex h-6 w-[5.5rem] -translate-x-1/2 items-center justify-end gap-2 rounded-full bg-black px-3"
            aria-hidden="true"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-700 ring-1 ring-neutral-600" />
          </div>

          <div dir="ltr" className="flex shrink-0 items-center justify-between px-6 pb-1 pt-2.5 text-[10px] font-semibold text-neutral-900">
            <span className="tabular-nums">{time}</span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="text-[8px] font-medium text-emerald-600">5G</span>
              <span className="flex items-end gap-px">
                <span className="h-1 w-0.5 rounded-sm bg-neutral-900" />
                <span className="h-1.5 w-0.5 rounded-sm bg-neutral-900" />
                <span className="h-2 w-0.5 rounded-sm bg-neutral-900" />
                <span className="h-2.5 w-0.5 rounded-sm bg-neutral-300" />
              </span>
              <span className="h-2.5 w-4 rounded-sm border border-neutral-900 p-px">
                <span className="block h-full w-2/3 rounded-[1px] bg-neutral-900" />
              </span>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col px-3 pb-1 pt-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={variant}
                className="flex min-h-0 flex-1 flex-col gap-2"
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
            {variant === "boosty" ? (
              <>
                <HeroChat
                  key={`b${loop}`}
                  client="Our work is scattered across ten different tools."
                  clientAvatar={{ letter: "D", className: "bg-sky-600" }}
                  me="Ten tools, but you probably act on three things. Let's design around those."
                />
                <BoostyMorph key="b" onLoop={nextTurn} />
              </>
            ) : (
              <>
                <HeroChat
                  key={`f${loop}`}
                  client="Do we really need another budget app?"
                  clientAvatar={{ letter: "M", className: "bg-amber-500" }}
                  me="Only if it solves the real problem and feels effortless."
                />
                <Morph key="f" onLoop={nextTurn} />
              </>
            )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex shrink-0 justify-center bg-white py-2">
            <span className="h-1 w-20 rounded-full bg-neutral-300" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
