"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { PORTRAIT_D, PORTRAIT_H, PORTRAIT_W } from "@/lib/portrait-path";

/*
 * One material for the whole hero: a field of small dots on a grid.
 * A shape is drawn off screen, sampled on the grid, and every pixel that passes becomes one dot.
 * Three moves: form (dots fly in and assemble), burst (the shape blows apart along each dot's own
 * direction) and reform (they come back together as the next shape). The cursor shoves the dots,
 * and they spring back. Scrolling past half the hero swirls the dots away; scrolling back up gathers them again.
 */

// The portrait as separate dots (true) or as one fine continuous line of tiny dots (false)
const DOTTED_PORTRAIT = true;

export type DotShape = "r" | "e" | "portrait" | "form";


export type DotAnim = "burst" | "rain" | "wave" | "swirl" | "fade";


const INKS = {
  black: { dot: "rgba(0,0,0,0.32)", sheet: "rgba(0,0,0,0.1)" },
} as const;
const REACH = 175; // how close the cursor has to get to push a dot
const PUSH = 6500; // shove strength, falls off with distance
const SPRING = 0.02; // pull back home: low, so they drift far
const FRICTION = 0.93; // high, so a shove keeps carrying after the cursor left
const FORM = 1500; // ms one dot takes to land
const STAGGER = 650; // ms spread of start times across the field
const BURST = 600; // ms a shape takes to blow apart
const GATHER = 0.008; // how much of the swirl is undone per frame on the way back up: about 2s for all of it
const INTRO_WAIT = 0; // ms between the page having loaded and the dots starting to gather

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// Stable pseudo-random number in [0, 1) from two integers, so the pattern never shimmers
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};


/** Draw a letter so that its outline reaches the edges of a `w` by `h` box. */
function drawLetterToFill(letter: string, ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#fff";
  ctx.font = '800 100px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.textAlign = "left";
  const m = ctx.measureText(letter);
  // the inked area, without the letter's side bearings
  const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.save();
  ctx.scale(w / inkW, h / inkH);
  ctx.fillText(letter, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  ctx.restore();
}

/** Draw a shape, in white on transparent, into a square of side `s`. */
function drawShape(shape: DotShape, ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  if (shape === "r" || shape === "e") {
    const letter = shape.toUpperCase();
    ctx.font = '800 100px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textAlign = "center";
    const ref = ctx.measureText(letter);
    const cap = ref.actualBoundingBoxAscent + ref.actualBoundingBoxDescent || 72;
    const size = (s * 0.92 * 100) / cap;
    ctx.font = `800 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const m = ctx.measureText(letter);
    ctx.fillText(letter, s / 2, s / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  } else if (shape === "portrait") {
    const sc = (Math.min(s / PORTRAIT_W, s / PORTRAIT_H) * 0.98);
    ctx.save();
    ctx.translate((s - PORTRAIT_W * sc) / 2, (s - PORTRAIT_H * sc) / 2);
    ctx.scale(sc, sc);
    const path = new Path2D(PORTRAIT_D);
    // The art is a drawing whose lines are thin filled shapes: filling it keeps each line single, as drawn
    // (outlining the shapes turned every thin stroke into a double line and muddied the beard)
    ctx.fill(path, "evenodd");
    if (DOTTED_PORTRAIT) {
      // a little weight, so the thin lines are wide enough to catch dots on the grid
      ctx.lineWidth = 2 / sc;
      ctx.stroke(path);
    }
    ctx.restore();
  } else {
    // A phone-like form: solid on the right, thinning to sparse dots on the left (applied while sampling)
    const rr = (x: number, y: number, w: number, h: number, r: number, fill = true) => {
      ctx.beginPath();
      ctx.roundRect(x * s, y * s, w * s, h * s, r * s);
      if (fill) ctx.fill();
      else ctx.stroke();
    };
    ctx.lineWidth = s * 0.03;
    rr(0.2, 0.03, 0.6, 0.94, 0.1, false);
    rr(0.3, 0.12, 0.4, 0.05, 0.025);
    rr(0.3, 0.22, 0.4, 0.34, 0.04);
    rr(0.3, 0.62, 0.4, 0.04, 0.02);
    rr(0.3, 0.7, 0.26, 0.04, 0.02);
    rr(0.3, 0.8, 0.4, 0.09, 0.045);
  }
}

type Field = {
  n: number;
  hx: Float32Array; hy: Float32Array; // home
  sx: Float32Array; sy: Float32Array; // where each dot starts from when forming
  ox: Float32Array; oy: Float32Array; vx: Float32Array; vy: Float32Array; // the cursor's shove
  dl: Float32Array; // start delay
  bx: Float32Array; by: Float32Array; // burst direction
  size: number;
  d: number; // dot size
  a: number; // opacity of the whole shape
  cx: number; cy: number; // centre of the shape
};

const CYCLE_MS = 6500; // how long each shape holds before it bursts into the next

export function HeroDots({ initial = "r", cycle }: { initial?: DotShape; cycle?: readonly DotShape[] }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cycleStep = useRef(0);
  const [shape, setShape] = useState<DotShape>(cycle?.[0] ?? initial);
  const shapeRef = useRef<DotShape>(initial);
  const apiRef = useRef<{ setShape: (s: DotShape) => void; redraw: () => void } | null>(null);
  const anim: DotAnim = "rain";
  const animRef = useRef<DotAnim>(anim);
  const dotColorRef = useRef<string>(INKS.black.dot);
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c2d: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let field: Field | null = null;
    let mode: "held" | "forming" | "bursting" | "rest" = "held";
    let modeAt = 0;
    let pending: DotShape | null = null;
    let running = false;
    let visible = true;
    let dead = false;
    const pointer = { x: -9999, y: -9999 };
    // 0 → 1 as the page is scrolled: how far the shape has swirled away
    let swirl = 0; // what's on screen
    let swirlTo = 0; // where the scroll says it should be; `swirl` follows at its own pace
    const section = host.closest("section");
    const readSwirl = () => {
      if (!section || reduce) return;
      // starts once half the hero's height has been scrolled, done just before it leaves the screen
      const h = section.offsetHeight;
      swirlTo = Math.min(1, Math.max(0, (window.scrollY - h * 0.25) / (h * 0.4)));
    };

    const gap = () => (width < 700 ? 6 : 5);
    const dotSize = () => (width < 700 ? 2.2 : 2.4);

    // Sample a shape on the grid into a field of dots
    const build = (which: DotShape): Field | null => {
      if (!width || !height) return null;
      // The portrait is a line, so its dots sit close enough to read as one solid stroke
      const fine = which === "portrait" && !DOTTED_PORTRAIT;
      const g = fine ? 1 : which === "portrait" ? 3 : gap();
      const wide = width >= 1024;
      const base = wide ? Math.min(height * 1.2, width * 0.72) : Math.min(height * 1.0, width * 1.35);
      const size = Math.round(which === "portrait" ? base * 0.72 : base);
      // below desktop widths the R sits towards the bottom left corner
      const corner = which === "r" && !wide;
      const boxW = corner ? Math.round(width * 0.9) : size;
      // the letter's own proportions, a little taller than it is wide
      const boxH = corner ? Math.round(boxW * 1.08) : size;
      // The portrait sits in the middle of the screen; the other shapes are pushed right
      const across = which === "portrait" ? width * (wide ? 0.64 : 0.6) : width * (wide ? 0.7 : 0.66);
      // on right-to-left pages the text is on the right, so the shapes move to the left
      const rtl = getComputedStyle(host).direction === "rtl";
      const cx = rtl ? width - across : across;
      // in the corner it starts on the same margin as the text above it
      const margin = width < 768 ? 24 : 48;
      const left = corner ? Math.round((rtl ? width - margin - boxW : margin) / g) * g : Math.round((cx - size / 2) / g) * g;
      const top = corner ? Math.floor((height * 0.9 - boxH) / g) * g : Math.round((height / 2 - size / 2) / g) * g;

      // The portrait is sampled at twice the resolution so its line can be finer than a screen pixel
      const S = fine ? 2 : 1;
      const off = document.createElement("canvas");
      off.width = boxW * S;
      off.height = boxH * S;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return null;
      if (corner) drawLetterToFill("R", octx, boxW, boxH);
      else drawShape(which, octx, size * S);
      const data = octx.getImageData(0, 0, boxW * S, boxH * S).data;

      const xs: number[] = [];
      const ys: number[] = [];
      const W = boxW * S;
      const step = S > 1 ? 1 : g; // one sample per pixel of the sampling canvas
      for (let y = 0; y < boxH * S; y += step) {
        for (let x = 0; x < W; x += step) {
          if (data[(y * W + x) * 4 + 3] < (fine ? 45 : 128)) continue;
          // The form thins from solid (right) to sparse (left)
          if (which === "form") {
            const density = 0.18 + 0.82 * (x / size);
            if (hash(x, y) > density) continue;
          }
          xs.push(left + x / S);
          ys.push(top + y / S);
        }
      }
      const n = xs.length;
      const f: Field = {
        n,
        hx: Float32Array.from(xs), hy: Float32Array.from(ys),
        sx: new Float32Array(n), sy: new Float32Array(n),
        ox: new Float32Array(n), oy: new Float32Array(n),
        vx: new Float32Array(n), vy: new Float32Array(n),
        dl: new Float32Array(n), bx: new Float32Array(n), by: new Float32Array(n),
        size: corner ? Math.max(boxW, boxH) : size,
        d: fine ? 0.55 : which === "portrait" ? 2 : dotSize(),
        a: fine ? 0.55 : 0.8,
        cx: left + boxW / 2, cy: top + boxH / 2,
      };
      for (let i = 0; i < n; i++) {
        const a = hash(i, 1) * Math.PI * 2;
        const r = 0.6 + hash(i, 2) * 0.4;
        f.bx[i] = Math.cos(a) * r;
        f.by[i] = Math.sin(a) * r;
        f.dl[i] = hash(i, 3) * STAGGER;
        if (animRef.current === "wave") f.dl[i] = ((xs[i] - left) / size) * 1100 + hash(i, 4) * 120;
        else if (animRef.current === "rain") f.dl[i] = hash(i, 3) * 500 + ((ys[i] - top) / size) * 450;
        else if (animRef.current === "swirl") f.dl[i] = hash(i, 3) * 350 + Math.hypot(xs[i] - (left + size / 2), ys[i] - (top + size / 2)) / size * 600;
      }
      return f;
    };

    const placeStarts = (f: Field) => {
      const kind = animRef.current;
      for (let i = 0; i < f.n; i++) {
        if (kind === "rain") {
          f.sx[i] = f.hx[i] + (hash(i, 5) - 0.5) * 24;
          f.sy[i] = f.hy[i] - height * 0.9 - hash(i, 6) * 260;
        } else if (kind === "wave") {
          f.sx[i] = f.hx[i] - 170;
          f.sy[i] = f.hy[i] + Math.sin(f.hx[i] * 0.02) * 40;
        } else if (kind === "swirl") {
          const rx = f.hx[i] - f.cx;
          const ry = f.hy[i] - f.cy;
          const c = Math.cos(2.4);
          const sn = Math.sin(2.4);
          f.sx[i] = f.cx + (rx * c - ry * sn) * 1.6;
          f.sy[i] = f.cy + (rx * sn + ry * c) * 1.6;
        } else if (kind === "fade") {
          f.sx[i] = f.hx[i];
          f.sy[i] = f.hy[i];
        } else {
          f.sx[i] = f.hx[i] + f.bx[i] * f.size * 0.55;
          f.sy[i] = f.hy[i] + f.by[i] * f.size * 0.55;
        }
      }
    };

    // One frame. Returns true while anything is still moving.
    const draw = (now: number, physics: boolean) => {
      c2d.clearRect(0, 0, width, height);
      const f = field;
      if (!f || mode === "held") return false;
      // still waiting for the rest of the hero: nothing on screen yet, but keep the clock running
      if (mode === "forming" && now < modeAt) return true;
      let busy = false;
      let alpha = 1;
      let burstT = 0;

      if (mode === "bursting") {
        burstT = Math.min(1, (now - modeAt) / BURST);
        alpha = 1 - burstT;
        busy = true;
      }
      const at = now - modeAt;

      if (swirl !== swirlTo) {
        // out follows the scroll closely; back in is held to a steady pace, however fast the page returns
        swirl = swirlTo > swirl ? swirl + (swirlTo - swirl) * 0.2 : Math.max(swirlTo, swirl - GATHER);
        if (Math.abs(swirlTo - swirl) < 0.001) swirl = swirlTo;
        busy = true;
      }

      const kind = animRef.current;
      c2d.fillStyle = dotColorRef.current;
      c2d.globalAlpha = alpha * f.a;
      c2d.beginPath();
      for (let i = 0; i < f.n; i++) {
        let x = f.hx[i];
        let y = f.hy[i];
        const d = f.d;
        let ds = d;
        if (mode === "forming") {
          const t = Math.min(1, Math.max(0, (at - f.dl[i]) / FORM));
          if (t === 0) {
            busy = true; // keep the loop running for dots that have yet to set off
            continue; // and don't show them
          }
          if (t < 1) {
            busy = true;
            const e = easeInOut(t);
            x = f.sx[i] + (x - f.sx[i]) * e;
            y = f.sy[i] + (y - f.sy[i]) * e;
            if (kind === "fade") ds = d * (0.15 + 0.85 * e);
          }
        } else if (mode === "bursting") {
          const e = easeInOut(burstT);
          if (kind === "rain") y += height * 0.8 * e * (0.6 + hash(i, 7) * 0.8);
          else if (kind === "wave") x += 220 * e * (0.5 + hash(i, 7));
          else if (kind === "fade") ds = d * (1 - 0.85 * e);
          else {
            x += f.bx[i] * f.size * 0.55 * e;
            y += f.by[i] * f.size * 0.55 * e;
          }
        }
        if (swirl > 0) {
          // the rim lets go first: each dot circles the centre, faster and wider as it goes
          const rx = x - f.cx;
          const ry = y - f.cy;
          const r = Math.hypot(rx, ry);
          const rim = Math.min(1, r / (f.size * 0.6));
          const wait = (1 - rim) * 0.25 + hash(i, 8) * 0.15;
          const t = Math.min(1, Math.max(0, (swirl - wait) / 0.6));
          const turn = t * t * (2.6 + hash(i, 9) * 1.2);
          const out = 1 + t * t * (0.9 + hash(i, 10) * 0.9);
          const c = Math.cos(turn);
          const sn = Math.sin(turn);
          x = f.cx + (rx * c - ry * sn) * out;
          y = f.cy + (rx * sn + ry * c) * out;
          ds *= 1 - 0.6 * t; // thinning out as they fly off
        }
        if (physics) {
          const dx = x + f.ox[i] - pointer.x;
          const dy = y + f.oy[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < REACH * REACH) {
            const force = PUSH / Math.max(d2, 400);
            const dist = Math.sqrt(d2) || 1;
            f.vx[i] += (dx / dist) * force;
            f.vy[i] += (dy / dist) * force;
          }
          f.vx[i] = (f.vx[i] - f.ox[i] * SPRING) * FRICTION;
          f.vy[i] = (f.vy[i] - f.oy[i] * SPRING) * FRICTION;
          f.ox[i] += f.vx[i];
          f.oy[i] += f.vy[i];
          if (!busy && (Math.abs(f.vx[i]) > 0.02 || Math.abs(f.vy[i]) > 0.02)) busy = true;
        }
        c2d.rect(x + f.ox[i] + (d - ds) / 2, y + f.oy[i] + (d - ds) / 2, ds, ds);
      }
      c2d.fill();
      c2d.globalAlpha = 1;

      if (mode === "forming" && at > FORM + STAGGER) mode = "rest";
      if (mode === "bursting" && burstT >= 1) {
        // The old shape is gone: build the next one and bring it in
        const next = pending ?? shapeRef.current;
        pending = null;
        field = build(next);
        if (field) placeStarts(field);
        mode = "forming";
        modeAt = now;
      }
      return busy;
    };

    const step = (now: number) => {
      if (!running || dead) return;
      const busy = draw(now, !reduce);
      if (!visible || !busy) {
        running = false;
        return;
      }
      requestAnimationFrame(step);
    };
    const wake = () => {
      if (running || dead || !visible || reduce) return;
      running = true;
      requestAnimationFrame(step);
    };

    const measure = () => {
      const r = host.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      measure();
      field = build(shapeRef.current);
      if (!field) return;
      if (reduce) {
        mode = "rest";
        draw(performance.now(), false);
        return;
      }
      placeStarts(field);
      mode = "forming";
      modeAt = performance.now() + INTRO_WAIT;
      wake();
    };

    apiRef.current = {
      redraw: () => {
        draw(performance.now(), false);
        wake();
      },
      setShape: (next) => {
        if (!field || mode === "held") return;
        if (reduce) {
          field = build(next);
          draw(performance.now(), false);
          return;
        }
        pending = next;
        if (mode !== "bursting") {
          mode = "bursting";
          modeAt = performance.now();
        }
        wake();
      },
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      wake();
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onScroll = () => {
      readSwirl();
      wake();
    };
    readSwirl();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        field = build(shapeRef.current);
        if (field && performance.now() >= modeAt) mode = "rest";
        else if (field) placeStarts(field);
        draw(performance.now(), false);
        wake();
      }, 200);
    };
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    });
    io.observe(host);

    // the dots gather once the page behind them has loaded, and only that once: a resize afterwards only redraws them
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const loaded = new Promise<void>((done) => {
      if (document.readyState === "complete") done();
      else window.addEventListener("load", () => done(), { once: true });
    });
    Promise.allSettled([fonts, loaded]).then(() => !dead && start());

    return () => {
      dead = true;
      apiRef.current = null;
      clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      io.disconnect();
    };
  }, [reduce]);

  // Burst and reform into the next shape every few seconds
  useEffect(() => {
    if (!cycle || cycle.length < 2 || reduce) return;
    // The letters swap faster than the portrait is held
    const id = setTimeout(() => {
      cycleStep.current += 1;
      setShape(cycle[cycleStep.current % cycle.length]);
    }, shape === "portrait" ? CYCLE_MS : 8000);
    return () => clearTimeout(id);
  }, [shape, cycle, reduce]);

  useEffect(() => {
    shapeRef.current = shape;
    apiRef.current?.setShape(shape);
  }, [shape]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
    </>
  );
}
