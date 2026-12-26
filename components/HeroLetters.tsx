"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/*
 * Two dotted letters, R and E, taking turns: the next letter slides in from the right edge and pushes
 * the one on screen into the left half, while the letter that was already there is pushed off the left.
 * The dots of a letter leave one after another, front edge first, so the shape stretches as it is shoved.
 */

const GAP = 5;
const DOT = 2.4;
const COLOR = "rgba(0,0,0,0.32)";
const MOVE = 1500; // ms a letter takes to travel to its next place
const HOLD = 2300; // ms the pair rests before the next push
const SPREAD = 420; // ms between the first and the last dot of a letter starting to move

const LETTERS = ["R", "E"] as const;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Glyph = {
  dx: Float32Array; dy: Float32Array; dl: Float32Array; n: number;
  rd: Float32Array; ro: Float32Array; // rain: start delay and how far above the dot begins
};
type Piece = { glyph: number; from: number; to: number; at: number; exit: boolean; rain?: boolean };

const RAIN = 1500; // ms one dot takes to land
// Stable pseudo-random number in [0, 1) so the pattern never shimmers
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Sample one letter on the grid into dot offsets from its centre. */
function sampleLetter(ch: string, size: number): Glyph | null {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = "#fff";
  ctx.font = '800 100px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.textAlign = "center";
  const ref = ctx.measureText(ch);
  const cap = ref.actualBoundingBoxAscent + ref.actualBoundingBoxDescent || 72;
  const px = (size * 100) / cap; // the letter is as tall as the whole canvas
  ctx.font = `800 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const m = ctx.measureText(ch);
  ctx.fillText(ch, size / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const data = ctx.getImageData(0, 0, size, size).data;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let y = 0; y < size; y += GAP) {
    for (let x = 0; x < size; x += GAP) {
      if (data[(y * size + x) * 4 + 3] >= 128) {
        xs.push(x - size / 2);
        ys.push(y - size / 2);
      }
    }
  }
  const n = xs.length;
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const dl = new Float32Array(n);
  // front edge (leftmost dots) moves first; the trailing edge follows
  for (let i = 0; i < n; i++) dl[i] = ((xs[i] - lo) / Math.max(1, hi - lo)) * SPREAD;
  const top = Math.min(...ys);
  const span = Math.max(1, Math.max(...ys) - top);
  const rd = new Float32Array(n);
  const ro = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    rd[i] = hash(i, 3) * 500 + ((ys[i] - top) / span) * 450; // the top rows land first, like the rain on /v2
    ro[i] = 0.9 + hash(i, 6) * 0.3;
  }
  return { dx: Float32Array.from(xs), dy: Float32Array.from(ys), dl, n, rd, ro };
}

export function HeroLetters() {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c2d: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let glyphs: (Glyph | null)[] = [];
    let pieces: Piece[] = [];
    let step = 0; // how many letters have come in so far
    let nextAt = 0;
    let raf = 0;
    let visible = true;
    let dead = false;

    const slots = () => ({ right: width * 0.76, left: width * 0.26, inX: width + width * 0.3, outX: -width * 0.3 });

    const measure = () => {
      const r = host.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      const size = Math.round(height / GAP) * GAP; // full height
      glyphs = LETTERS.map((ch) => sampleLetter(ch, size));
    };

    // The next letter comes in from the right; what is on screen shifts one place to the left
    const push = (now: number) => {
      const s = slots();
      const first = step === 0;
      const next: Piece[] = [];
      for (const p of pieces) {
        if (p.exit) continue; // already pushed out
        const place = p.to > (s.left + s.right) / 2 ? "right" : "left";
        if (place === "right") next.push({ glyph: p.glyph, from: p.to, to: s.left, at: now, exit: false });
        else next.push({ glyph: p.glyph, from: p.to, to: s.outX, at: now, exit: true });
      }
      // The very first R rains in; every later letter is pushed in from the right
      next.push({ glyph: step % LETTERS.length, from: first ? s.right : s.inX, to: s.right, at: now, exit: false, rain: first });
      pieces = next;
      step += 1;
      nextAt = now + (first ? RAIN + 700 : MOVE + SPREAD) + HOLD;
    };

    const frame = (now: number) => {
      raf = 0;
      if (dead) return;
      c2d.clearRect(0, 0, width, height);
      if (!pieces.length) push(now);
      else if (now >= nextAt) push(now);
      const cy = height / 2;
      c2d.fillStyle = COLOR;
      c2d.beginPath();
      for (const p of pieces) {
        const g = glyphs[p.glyph];
        if (!g) continue;
        if (p.rain) {
          for (let i = 0; i < g.n; i++) {
            const t = Math.min(1, Math.max(0, (now - p.at - g.rd[i]) / RAIN));
            const e = easeInOut(t);
            c2d.rect(p.to + g.dx[i], cy + g.dy[i] - height * g.ro[i] * (1 - e), DOT, DOT);
          }
          continue;
        }
        for (let i = 0; i < g.n; i++) {
          const t = Math.min(1, Math.max(0, (now - p.at - g.dl[i]) / MOVE));
          const x = p.from + (p.to - p.from) * easeInOut(t) + g.dx[i];
          if (x < -DOT || x > width + DOT) continue;
          c2d.rect(x, cy + g.dy[i], DOT, DOT);
        }
      }
      c2d.fill();
      if (visible) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      measure();
      if (reduce) {
        // No motion: the pair simply sits there, R and E
        const s = slots();
        pieces = [
          { glyph: 0, from: s.left, to: s.left, at: -1e6, exit: false },
          { glyph: 1, from: s.right, to: s.right, at: -1e6, exit: false },
        ];
        step = 2;
        nextAt = Infinity;
        frame(performance.now());
        return;
      }
      pieces = [];
      step = 0;
      raf = requestAnimationFrame(frame);
    };

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = 0;
        start();
      }, 200);
    };
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !raf && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(host);

    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => !dead && start(), () => !dead && start());

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      io.disconnect();
    };
  }, [reduce]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
