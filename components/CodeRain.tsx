"use client";

import { useEffect, useRef } from "react";

const CHARS = "01{}<>/;=()[]$#&*+-_~".split("");
const CELL = 8; // column width and row height, px
const STEP = 75; // ms between steps

/** A square of random code characters that rain down and fade, like a code drop. Runs only while on screen. */
export function CodeRain({ size = 40, height = size, className = "" }: { size?: number; height?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const color = getComputedStyle(canvas).color;
    const cols = Math.floor(size / CELL);
    const rows = Math.floor(height / CELL);
    const x0 = (size - cols * CELL) / 2 + CELL / 2;
    // every column drops at its own pace, starting at a random height
    const drops = Array.from({ length: cols }, () => ({
      y: -Math.floor(Math.random() * rows * 2),
      skip: Math.random() < 0.3 ? 2 : 1,
    }));

    ctx.font = `${CELL + 1}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let tick = 0;
    const step = () => {
      tick++;
      // fade what is already drawn, then add the new heads
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, size, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      drops.forEach((d, i) => {
        if (tick % d.skip !== 0) return; // slow columns wait, so a cell is never drawn over twice
        d.y++;
        if (d.y >= 0 && d.y <= rows) {
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], x0 + i * CELL, d.y * CELL + CELL / 2);
        }
        if (d.y > rows + Math.random() * rows * 2) d.y = -Math.floor(Math.random() * rows);
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let k = 0; k < 40; k++) step();
      return;
    }

    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(step, STEP);
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [size, height]);

  return <canvas ref={ref} aria-hidden style={{ width: size, height }} className={className} />;
}
