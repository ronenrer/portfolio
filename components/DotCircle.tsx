"use client";

import { useEffect, useRef } from "react";

const GAP = 3; // spacing of the dots
const DOT = 1.05; // dot radius
const GROW = 1300; // ms to grow out from the centre
const PUSH = 30; // radius of the pointer's push
const SPRING = 0.12;
const DAMP = 0.8;
const PAD = 20; // canvas room around the circle, so pushed dots aren't cut off

const hash = (a: number, b = 0) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Dot = { x: number; y: number; delay: number; ox: number; oy: number; vx: number; vy: number };

/** A circle of dots that grows out from its centre each time it scrolls into view, then shoves away and springs back while its list item is hovered. */
export function DotCircle({ size = 30, gap = GAP, dot = DOT, className = "" }: { size?: number; gap?: number; dot?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const full = size + PAD * 2;
    canvas.width = full * dpr;
    canvas.height = full * dpr;
    ctx.scale(dpr, dpr);
    ctx.translate(PAD, PAD);

    const color = getComputedStyle(canvas).color;
    const r = size / 2 - dot;
    const dots: Dot[] = [];
    // concentric rings, so the circle is truly round rather than a stepped grid
    for (let rr = 0; rr <= r; rr += gap) {
      const count = rr === 0 ? 1 : Math.round((2 * Math.PI * rr) / gap);
      for (let q = 0; q < count; q++) {
        const ang = (q / count) * Math.PI * 2 + rr * 0.35;
        const k = dots.length;
        dots.push({
          x: size / 2 + Math.cos(ang) * rr,
          y: size / 2 + Math.sin(ang) * rr,
          delay: hash(k, 3) * 300 + (rr / (size / 2)) * 450,
          ox: 0, oy: 0, vx: 0, vy: 0,
        });
      }
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    let raf = 0;
    let visible = false;
    let t0 = 0;

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const time = now - t0;
      ctx.clearRect(-PAD, -PAD, full, full);
      ctx.fillStyle = color;
      for (const d of dots) {
        const p = reduce ? 1 : Math.min(Math.max((time - d.delay) / (GROW - 450), 0), 1);
        const e = easeOut(p);
        // the pointer shoves dots away; a spring pulls them home
        const px = d.x + d.ox - pointer.x;
        const py = d.y + d.oy - pointer.y;
        const dist = Math.hypot(px, py);
        if (dist < PUSH && dist > 0.01) {
          const f = (1 - dist / PUSH) * 2.2;
          d.vx += (px / dist) * f;
          d.vy += (py / dist) * f;
        }
        d.vx = (d.vx - d.ox * SPRING) * DAMP;
        d.vy = (d.vy - d.oy * SPRING) * DAMP;
        d.ox += d.vx;
        d.oy += d.vy;
        const x = size / 2 + (d.x - size / 2) * e + d.ox;
        const y = size / 2 + (d.y - size / 2) * e + d.oy;
        ctx.globalAlpha = Math.min(e * 2, 1);
        ctx.beginPath();
        ctx.arc(x, y, dot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        // grow out from the centre again every time it scrolls into view
        t0 = performance.now();
        for (const d of dots) {
          d.ox = d.oy = d.vx = d.vy = 0;
        }
        if (!raf) raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);

    // hovering anywhere on the surrounding list item sweeps the pointer across the dots
    const host: HTMLElement = canvas.closest("li") ?? canvas;
    const onMove = (ev: PointerEvent) => {
      if (reduce) return;
      const h = host.getBoundingClientRect();
      pointer.x = ((ev.clientX - h.left) / h.width) * size;
      pointer.y = ((ev.clientY - h.top) / h.height) * size;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [size, gap, dot]);

  // the wrapper keeps the layout at `size`; the canvas bleeds past it on every side
  return (
    <span aria-hidden style={{ width: size, height: size }} className={`relative ${className}`}>
      <canvas
        ref={ref}
        className="pointer-events-none absolute max-w-none"
        style={{ left: -PAD, top: -PAD, width: size + PAD * 2, height: size + PAD * 2 }}
      />
    </span>
  );
}
