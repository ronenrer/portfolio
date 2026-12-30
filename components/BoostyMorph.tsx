"use client";

import { useT } from "@/components/Locale";
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

type Palette = { name: string; chip: string; tiles: [string, string, string, string]; bar: string; barText: string; accent: string; accentText: string; paper: string };

// Boosty's world: a dark purple shell with warm, bright KPI tiles
const PALETTES: Palette[] = [
  { name: "Orange", chip: "#f45b28", tiles: ["#f45b28", "#f59e0b", "#fb923c", "#c2410c"], bar: "#2b1235", barText: "#ffffff", accent: "#2b1235", accentText: "#ffffff", paper: "#fff4ed" },
  { name: "Purple", chip: "#6d28d9", tiles: ["#6d28d9", "#8b5cf6", "#a78bfa", "#4c1d95"], bar: "#f45b28", barText: "#ffffff", accent: "#f45b28", accentText: "#ffffff", paper: "#f5f0ff" },
  { name: "Blue", chip: "#2563eb", tiles: ["#2563eb", "#0ea5e9", "#38bdf8", "#1e3a8a"], bar: "#ffffff", barText: "#1e293b", accent: "#f45b28", accentText: "#ffffff", paper: "#eff6ff" },
  { name: "Teal", chip: "#06b6c4", tiles: ["#06b6c4", "#14b8a6", "#22d3ee", "#0f766e"], bar: "#2b1235", barText: "#ffffff", accent: "#2b1235", accentText: "#ffffff", paper: "#ecfeff" },
  { name: "Gold", chip: "#eab308", tiles: ["#eab308", "#f59e0b", "#facc15", "#a16207"], bar: "#ffffff", barText: "#1e293b", accent: "#2b1235", accentText: "#ffffff", paper: "#fefce8" },
];

// Short loop: sketch, three designed options (each in its own random color), then code
const STEP_STAGE = [0, 1, 1, 1, 2];
const STEP_OPT = [0, 0, 1, 2, 2];
const STEP_MS = [2400, 1100, 1100, 1100, 1900];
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


const STAGES = ["Sketch", "Design", "Code"] as const;
const INK = "#8a8a8a";
const NONE = "rgba(255,255,255,0)";
const CODE_BG = "#262626";
const CODE_BORDER = "#404040";

// Three layouts: the same four pieces, rearranged
type Slot = { order: number; grow: number; w: string; self?: "flex-start" | "flex-end" };
const LAYOUTS: Record<string, [Slot, Slot, Slot]> = {
  topbar: [{ order: 0, grow: 1, w: "100%" }, { order: 0, grow: 1, w: "100%" }, { order: 4, grow: 1, w: "100%" }],
  kpis: [{ order: 1, grow: 3, w: "100%" }, { order: 2, grow: 1.5, w: "100%" }, { order: 0, grow: 2.6, w: "100%" }],
  list: [{ order: 2, grow: 3.2, w: "100%" }, { order: 1, grow: 3.6, w: "100%" }, { order: 2, grow: 3, w: "100%" }],
  cta: [
    { order: 3, grow: 1, w: "66%", self: "flex-start" },
    { order: 3, grow: 1, w: "100%" },
    { order: 1, grow: 1, w: "50%", self: "flex-end" },
  ],
};
const TILE_RADIUS = [10, 3, 18];
const CTA_RADIUS = [999, 4, 12];
const KPI_COLS = [2, 4, 2];
const KPI_VALUES = ["₪120K", "₪360K", "₪220K", "1st"];

// Dotted wireframe marks for the sketch (100x100 box)
const SKETCH: Record<string, string[]> = {
  topbar: ["M6 50 H26", "M38 28 H70 V72 H38 Z", "M80 28 H94 V72 H80 Z"],
  kpis: ["M2 50 H98", "M50 2 V98", "M8 26 H30", "M8 74 H30", "M58 26 H80", "M58 74 H80"],
  list: ["M6 16 H14 V28 H6 Z", "M22 22 H88", "M6 44 H14 V56 H6 Z", "M22 50 H78", "M6 72 H14 V84 H6 Z", "M22 78 H66"],
  cta: ["M10 50 H24", "M17 36 V64", "M38 50 H88"],
};

/** Copy inside the block designs, which are plain data and can't call the hook themselves. */
function T({ children }: { children: string }) {
  return useT()(children);
}

type Look = { bg: string; border: string; radius: number; text?: string; textColor?: string };
type Block = { id: string; look: (p: Palette, o: number) => [Look, Look, Look]; design?: (p: Palette, o: number) => ReactNode };

const BLOCKS: Block[] = [
  {
    id: "topbar",
    look: (p) => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: p.bar, border: p.bar, radius: 8, text: "boostAI", textColor: p.barText },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<TopBar />", textColor: "#f45151" },
    ],
  },
  {
    id: "kpis",
    look: () => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: NONE, border: NONE, radius: 0 },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<KpiCards />", textColor: "#6ee7b7" },
    ],
    design: (p, o) => (
      <div className="grid h-full w-full gap-1" style={{ gridTemplateColumns: `repeat(${KPI_COLS[o]}, minmax(0, 1fr))` }}>
        {p.tiles.map((c, i) => (
          <div
            key={c}
            className="flex flex-col justify-center overflow-hidden pr-1.5 text-white"
            style={{ background: c, borderRadius: TILE_RADIUS[o], paddingLeft: 8 + TILE_RADIUS[o] * 0.7 }}
          >
            <span className="text-[6px] uppercase opacity-80"><T>{["Sales", "Costs", "Pay", "Rank"][i]}</T></span>
            <span className="truncate text-[10px] font-semibold">{KPI_VALUES[i]}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "list",
    look: () => [
      { bg: NONE, border: INK, radius: 4 },
      { bg: NONE, border: NONE, radius: 0 },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<TaskList />", textColor: "#6ee7b7" },
    ],
    design: (p) => (
      <div className="flex h-full w-full flex-col gap-1">
        {[70, 55, 82].map((w, i) => (
          <div key={w} className="flex min-h-0 flex-1 items-center gap-1.5 rounded-md border border-black/5 bg-white px-1.5 shadow-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.tiles[i] }} />
            <span className="h-1 rounded-full bg-neutral-300" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "cta",
    look: (p, o) => [
      { bg: NONE, border: INK, radius: 12 },
      { bg: p.accent, border: p.accent, radius: CTA_RADIUS[o], text: "+ New task", textColor: p.accentText },
      { bg: CODE_BG, border: CODE_BORDER, radius: 4, text: "<AddTask />", textColor: "#f45151" },
    ],
  },
];

/** Same idea as the Floe card: dotted sketch, three designed layouts in changing colors, then the code. */
export function BoostyMorph({ onLoop }: { onLoop?: () => void }) {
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
  const p = PALETTES[palette];
  const cardBg = ["#ffffff", p.paper, "#171717"][stage];

  return (
    <>
      <article className="flex shrink-0 flex-col rounded-xl border border-neutral-200/80 bg-white p-3 shadow-sm">
        <p className="mb-2 text-[8px] font-semibold uppercase tracking-wider text-neutral-400">{t("Boosty: sketch, design, code")}</p>
        <motion.div
          className="flex h-[16.5rem] shrink-0 flex-col overflow-hidden rounded-lg border border-neutral-200/80 p-2"
          animate={{ backgroundColor: cardBg }}
          transition={{ duration: 0.35 }}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-1.5" aria-hidden="true">
            {BLOCKS.map((b, i) => {
              const look = b.look(p, opt)[stage];
              const slot = LAYOUTS[b.id][opt];
              return (
                <motion.div
                  key={b.id}
                  layout
                  style={{ order: slot.order, flexGrow: slot.grow, flexBasis: 0, width: slot.w, alignSelf: slot.self }}
                  className={`relative flex min-h-0 items-center justify-center border border-solid ${stage === 0 ? "" : "overflow-hidden"}`}
                  animate={{
                    backgroundColor: look.bg,
                    borderColor: stage === 0 ? NONE : look.border,
                    borderRadius: look.radius,
                  }}
                  transition={{ duration: 0.35, delay: i * 0.03 }}
                >
                  {stage === 0 && (
                    <motion.div
                      className="pointer-events-none absolute inset-0"
                      initial={{ clipPath: "inset(0 100% 0 0)" }}
                      animate={{ clipPath: "inset(0 0% 0 0)" }}
                      transition={{ duration: 0.5, delay: 0.4 + i * 0.25, ease: "easeInOut" }}
                    >
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                        <g fill="none" stroke={INK} strokeWidth="1.75" strokeLinecap="round" strokeDasharray="1 4.5">
                          <path d="M2 2 H98 V98 H2 Z" vectorEffect="non-scaling-stroke" />
                          {SKETCH[b.id].map((d) => (
                            <path key={d} d={d} vectorEffect="non-scaling-stroke" />
                          ))}
                        </g>
                      </svg>
                    </motion.div>
                  )}
                  {stage === 1 && b.design && (
                    <motion.div
                      key={`${b.id}-${opt}-${palette}`}
                      className="absolute inset-0"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4 }}
                    >
                      {b.design(p, opt)}
                    </motion.div>
                  )}
                  {look.text && (
                    <motion.span
                      key={`${b.id}-${stage}`}
                      dir="auto"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4, delay: 0.25 }}
                      className={`relative truncate px-1.5 ${stage === 2 ? "font-[family-name:var(--font-spline-mono)] text-[8px]" : "text-[9px] font-semibold"}`}
                      style={{ color: look.textColor }}
                    >
                      {t(look.text)}
                    </motion.span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </article>

      <div className="flex shrink-0 items-center justify-between px-1 pb-1 pt-3">
        <div className="flex gap-3 text-[8px] uppercase tracking-wider">
          {STAGES.map((name, i) => (
            <span key={name} className={i === stage ? "font-semibold text-neutral-900" : "text-neutral-400"}>
              {t(name)}
              {i === 1 && stage === 1 ? ` ${opt + 1}/3` : ""}
            </span>
          ))}
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {PALETTES.map((pal, i) => (
            <span
              key={pal.name}
              className={`h-4 w-4 rounded-full border border-black/10 transition-transform duration-500 ${i === palette && stage === 1 ? "scale-125 ring-2 ring-neutral-900 ring-offset-1" : ""}`}
              style={{ background: pal.chip }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
