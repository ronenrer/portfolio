"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";

const GAP = 5; // spacing between rings and between dots
const DOT = 1.15; // dot radius
const SPEED = 0.42; // radians per second at the centre; outer rings turn slower
const ARMS = 3; // spiral arms of the brighter band
const PAD = 100; // extra canvas above the disc, so the rain has room to fall
const SIDE = 230; // extra canvas at the sides and below, so dots can fall out of the disc
const FALL_MS = 1400; // how long a dot takes to fall into place
const BREAK_MAX = 0.62; // how far the swirl is allowed to break apart
const START_MS = 250; // wait before the rain starts (the gate in ApproachV2 already holds it until the title has finished)

/** When `breakup` (0 to 1) rises, the swirl breaks into loose dots that keep winding outward in a spiral: its dots fall one after another. A small disc of dots that rains down into place, then keeps turning as a swirl (inner rings faster than outer ones, brightness following a fixed spiral). Some dots keep dropping out of the swirl and a new one falls in from above. */
export function DotSwirl({ size = 140, className = "", breakup, fallHeight = SIDE, gate, rain = true }: { size?: number; className?: string; breakup?: MotionValue<number>; fallHeight?: number; gate?: MotionValue<number>; rain?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = (size + SIDE * 2) * dpr;
    canvas.height = (size + PAD + fallHeight) * dpr;
    ctx.scale(dpr, dpr);

    const color = getComputedStyle(canvas).color;
    const c = SIDE + size / 2;
    const cy = PAD + size / 2;
    const R0 = size / 2;
    const R = R0 - DOT - 1;
    const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const dots: { r: number; a0: number; w: number; delay: number; drip: boolean; period: number; phase: number; sa: number; sd: number }[] = [];
    for (let rr = GAP; rr <= R; rr += GAP) {
      const count = Math.max(6, Math.round((2 * Math.PI * rr) / GAP));
      const w = SPEED / (1 + rr * 0.045);
      for (let q = 0; q < count; q++) {
        const k = dots.length;
        dots.push({
          r: rr,
          a0: (q / count) * Math.PI * 2,
          w,
          delay: START_MS + hash(k) * 1100,
          drip: hash(k + 7) < 0.4,
          period: 6 + hash(k + 3) * 6,
          phase: hash(k + 5),
          sa: hash(k + 11) * Math.PI * 2,
          sd: 25 + hash(k + 17) * 75,
        });
      }
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let t0 = 0;
    let seen = 0;
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

    const draw = (now: number) => {
      raf = 0;
      if (!visible) return;
      // held back (e.g. until the title above has finished): keep waiting, and start the rain only once the gate opens
      if (gate && gate.get() <= 0.02) {
        seen = now;
        ctx.clearRect(0, 0, size + SIDE * 2, size + PAD + fallHeight);
        raf = requestAnimationFrame(draw);
        return;
      }
      const t = reduce ? 0 : (now - t0) / 1000;
      const since = now - seen;
      ctx.clearRect(0, 0, size + SIDE * 2, size + PAD + fallHeight);
      // the break-up stops at this look: a turning core with the rim streamed away around it
      const b0 = Math.min(Math.max(breakup ? breakup.get() : 0, 0), BREAK_MAX);
      ctx.fillStyle = color;
      // the centre dot
      ctx.globalAlpha = 0.8 * (rain ? Math.min(Math.max((since - START_MS) / 800, 0), 1) : 1);
      ctx.beginPath();
      ctx.arc(c, cy, DOT + 0.3, 0, Math.PI * 2);
      ctx.fill();
      for (const d of dots) {
        const a = d.a0 + d.w * t;
        // fixed spiral bands: dots are brightest as they pass through one
        const band = 0.5 + 0.5 * Math.cos(ARMS * (a - d.r * 0.1));
        const edge = 1 - Math.pow(d.r / R, 3) * 0.55;
        let alpha = (0.08 + 0.82 * band) * edge;
        let dy = 0;
        // rain in from above when it scrolls into view
        const landed = reduce || !rain ? 1 : Math.min(Math.max((since - d.delay) / FALL_MS, 0), 1);
        let streak = 0;
        if (landed < 1) {
          if (since < d.delay) continue; // still up in the cloud, not yet falling
          // gravity: the dot speeds up as it drops, and leaves a short streak behind it
          dy -= (1 - landed * landed) * (PAD - 20);
          streak = 4 + landed * 16;
          alpha = Math.max(alpha, 0.55) * Math.min(landed * 5, 1);
        } else if (d.drip && !reduce) {
          // every so often a dot drops out of the swirl and a new one falls in from above
          const cyc = (t / d.period + d.phase) % 1;
          if (cyc < 0.1) {
            const p = cyc / 0.1;
            dy -= (1 - easeOut(p)) * 40;
            alpha *= p;
          } else if (cyc > 0.9) {
            const p = (cyc - 0.9) / 0.1;
            dy += p * p * 40;
            alpha *= 1 - p;
          }
        }
        let x: number;
        let y: number;
        if (b0 > 0 && landed >= 1) {
          // the spiral breaks into loose dots that keep spiralling: each one winds outward along its own arm while the page drifts on
          // outer dots let go first, the core lets go last, so the middle keeps turning as a spiral while the rim streams away
          const thr = 0.05 + (1 - d.r / R) * 0.7 + (d.sa / 6.3) * 0.1;
          const e = Math.min(Math.max((b0 - thr) / 0.4, 0), 1);
          const ee = 1 - Math.pow(1 - e, 2);
          const ext = 15 + d.sd * 1.6;
          const rr = d.r + ee * ext;
          const aa = a + ee * (1.2 + ext * 0.011);
          x = c + Math.cos(aa) * rr;
          y = cy + Math.sin(aa) * rr + dy + ee * (0.1 + d.sd * 0.0025) * (fallHeight - 100);
          alpha = alpha * (1 - ee * 0.15) + ee * 0.28;
        } else {
          x = c + Math.cos(a) * d.r;
          y = cy + Math.sin(a) * d.r + dy;
        }
        ctx.globalAlpha = alpha;
        if (streak > 0) {
          ctx.globalAlpha = alpha * 0.45;
          ctx.fillRect(x - 0.45, y - streak, 0.9, streak);
          ctx.globalAlpha = alpha;
        }
        ctx.beginPath();
        ctx.arc(x, y, DOT, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        seen = performance.now();
        if (!t0) t0 = seen;
        if (!raf) raf = requestAnimationFrame(draw);
      }
    });
    // watch the disc's own box (the canvas is far taller than the disc), so the rain starts when the disc itself comes into view
    io.observe(canvas.parentElement ?? canvas);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [size, breakup, fallHeight, gate, rain]);

  // the canvas is much larger than the disc, so it sits out of flow and the page layout never sees it
  return (
    <div className="pointer-events-none relative" style={{ width: size, height: size }} aria-hidden>
      <canvas
        ref={ref}
        className={className}
        style={{ position: "absolute", left: -SIDE, top: -PAD, width: size + SIDE * 2, height: size + PAD + fallHeight }}
      />
    </div>
  );
}
