"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";

const GAP = 5; // spacing between rings and between dots
const DOT = 1.15; // dot radius
const SPEED = 0.42; // radians per second at the centre; outer rings turn slower
const ARMS = 3; // spiral arms of the brighter band
const PAD = 100; // how far above the disc the rain starts
const FALL_MS = 1400; // how long a dot takes to fall into place
const BREAK_MAX = 0.62; // how far the swirl is allowed to break apart
const START_MS = 250; // wait before the rain starts (the gate holds it until the title above has finished)
const FALL = 420; // how far the loose dots sink below the disc

/**
 * One swirl for the whole page. It rains into place in the Philosophy section, breaks into a cloud of
 * loose dots as you scroll, and then the very same dots travel down and build back into the spiral at
 * the centre of the Contact title. It is drawn on a fixed, viewport-sized canvas, so the
 * dots can fly between the two sections.
 */
export function DotSwirlFlow({
  size = 132,
  className = "",
  breakup,
  gate,
}: {
  size?: number;
  className?: string;
  breakup: MotionValue<number>;
  gate: MotionValue<number>;
}) {
  const origin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = origin.current;
    if (!box) return;
    // The canvas is fixed to the screen, so it lives in <body>: a section positioned with a transform would
    // otherwise become its containing block and carry the canvas along.
    const canvas = document.createElement("canvas");
    canvas.className = className ?? "";
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, { position: "fixed", left: "0", top: "0", width: "100vw", height: "100vh", zIndex: "12", pointerEvents: "none" });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const color = getComputedStyle(canvas).color;
    const R = size / 2 - DOT - 1;
    const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const dots: { r: number; a0: number; w: number; delay: number; drip: boolean; period: number; phase: number; sa: number; sd: number; st: number }[] = [];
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
          st: 0.18 + Math.pow(1 - rr / R, 1.4) * 0.42 + hash(k + 23) * 0.1, // outer dots set off first, the core last, so a turning spiral stays behind for a long while
        });
      }
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
    const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
    let raf = 0;
    let t0 = 0;
    let seen = 0;
    let wasNear = false;
    let drewLast = false;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!t0) t0 = now;
      const o = box.getBoundingClientRect();
      const ox = o.left + size / 2;
      // the swirl stays where it started, to the left of the sentence, and scrolls with the page
      const oy = o.top + size / 2;
      const near = o.top < H + 200 && o.width > 0;
      // the spiral forms centred over the Contact title (found from the page, so Contact itself needs nothing added)
      const tgtEl = document.querySelector("#contact h2");
      const contact = document.getElementById("contact");
      let g = 0;
      let ctop = 1e9;
      let tx = 0;
      let ty = 0;
      if (tgtEl && contact) {
        const tr = tgtEl.getBoundingClientRect();
        tx = tr.left + tr.width / 2;
        ty = tr.top + 10;
        ctop = contact.getBoundingClientRect().top;
        g = clamp01((H * 0.55 - ctop) / (H * 0.3)); // the flock only sets off once the sentence has reached the top
      }
      const targetNear = g > 0 && ty > -300 && ty < H + 300;
      const gateOpen = gate.get() > 0.02;

      if ((!near || !gateOpen) && !targetNear && g === 0) {
        // nothing to show: wait quietly, and restart the rain when the disc comes back
        if (drewLast) ctx.clearRect(0, 0, W, H);
        drewLast = false;
        wasNear = false;
        seen = now - 1e6; // when it is not in view, treat the rain as long finished
        if (near && !gateOpen) seen = now;
        return;
      }
      if (near && gateOpen && !wasNear) {
        if (g === 0) seen = now;
      }
      wasNear = near && gateOpen;

      const t = reduce ? 0 : (now - t0) / 1000;
      const since = now - seen;
      const b0 = clamp01(breakup.get()) * BREAK_MAX; // the same break-up as the spiral in Contact
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      drewLast = true;

      // the rain runs on its own clock, so scrolling fast (or the disc leaving the screen) never makes it skip to the end
      const rainLive = !reduce && since < 3300;
      if (g < 1) {
        ctx.globalAlpha = 0.8 * (rainLive ? clamp01((since - START_MS) / 800) : 1) * (1 - g);
        ctx.beginPath();
        ctx.arc(ox, oy, DOT + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (g > 0) {
        ctx.globalAlpha = 0.8 * g;
        ctx.beginPath();
        ctx.arc(tx, ty, DOT + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const d of dots) {
        const a = d.a0 + d.w * t;
        // fixed spiral bands: dots are brightest as they pass through one
        const band = 0.5 + 0.5 * Math.cos(ARMS * (a - d.r * 0.1));
        const edge = 1 - Math.pow(d.r / R, 3) * 0.55;
        const baseAlpha = (0.08 + 0.82 * band) * edge;
        let alpha = baseAlpha;
        let dy = 0;
        let streak = 0;
        const landed = rainLive ? clamp01((since - d.delay) / FALL_MS) : 1;
        if (landed < 1) {
          if (since < d.delay) continue; // still up in the cloud, not yet falling
          dy -= (1 - landed * landed) * (PAD - 20);
          streak = 4 + landed * 16;
          alpha = Math.max(alpha, 0.55) * Math.min(landed * 5, 1);
        } else if (d.drip && !reduce && g === 0) {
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

        // where the dot is in Philosophy: on its ring, or loose once the swirl has broken apart
        let x = ox + Math.cos(a) * d.r;
        let y = oy + Math.sin(a) * d.r + dy;
        const bl = b0 * landed; // break-up eases in as each dot lands, so it never jumps
        if (bl > 0) {
          // outer dots let go first, the core last, so the middle keeps turning while the rim streams away
          const thr = 0.05 + (1 - d.r / R) * 0.7 + (d.sa / 6.3) * 0.1;
          const e = clamp01((bl - thr) / 0.4);
          const ee = 1 - Math.pow(1 - e, 2);
          const ext = 15 + d.sd * 1.6;
          const rr = d.r + ee * ext;
          const aa = a + ee * (1.2 + ext * 0.011);
          x = ox + Math.cos(aa) * rr;
          y = oy + Math.sin(aa) * rr + dy + ee * (0.45 + d.sd * 0.008) * FALL;
          alpha = alpha * (1 - ee * 0.15) + ee * 0.28;
        }

        // then the same dot travels down like a swarm of bees and builds back into the spiral in Contact
        let r = DOT;
        if (g > 0) {
          const gi = clamp01((g - d.st) / 0.35);
          const k = gi * gi * (3 - 2 * gi);
          const sx = tx + Math.cos(a) * d.r;
          const sy = ty + Math.sin(a) * d.r;
          const fly = Math.sin(gi * Math.PI); // 0 when it sits still, 1 mid-flight
          // straight line to the spiral, turned about the spiral so the flock sweeps in along curving arcs
          const turn = fly * (1 - k) * (d.sa > Math.PI ? 1.8 : -1.8); // zero at both ends, so the dots never jump
          const lx = x + (sx - x) * k - sx;
          const ly = y + (sy - y) * k - sy;
          x = sx + lx * Math.cos(turn) - ly * Math.sin(turn);
          y = sy + lx * Math.sin(turn) + ly * Math.cos(turn);
          // each bee buzzes about its path
          const amp = fly * (10 + d.sd * 0.5);
          x += Math.sin(t * 5 + d.phase * 40) * amp;
          y += Math.cos(t * 4.3 + d.phase * 31) * amp;
          alpha = Math.max(alpha * (1 - k) + baseAlpha * k, 0.7 * fly);
          r = DOT + 0.35 * fly;
          streak = 0;
        }

        // as Contact scrolls on, the finished spiral keeps turning and breaks back into loose dots
        if (g >= 1) {
          const rb = clamp01((H * 0.35 - 120 - ctop) / 220); // starts about 120px of scrolling after the spiral has formed
          if (rb > 0) {
            const bb = rb * BREAK_MAX;
            const thr = 0.05 + (1 - d.r / R) * 0.7 + (d.sa / 6.3) * 0.1;
            const e = clamp01((bb - thr) / 0.4);
            const ee = 1 - Math.pow(1 - e, 2);
            const ext = 15 + d.sd * 1.6;
            const rr = d.r + ee * ext;
            const aa = a + ee * (1.2 + ext * 0.011);
            x = tx + Math.cos(aa) * rr;
            y = ty + Math.sin(aa) * rr + ee * (0.1 + d.sd * 0.0025) * FALL;
            alpha = baseAlpha * (1 - ee * 0.15) + ee * 0.28;
          }
        }

        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
        ctx.globalAlpha = alpha;
        if (streak > 0) {
          ctx.globalAlpha = alpha * 0.45;
          ctx.fillRect(x - 0.45, y - streak, 0.9, streak);
          ctx.globalAlpha = alpha;
        }
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
      canvas.remove();
    };
  }, [size, breakup, gate, className]);

  return (
    <div ref={origin} className="pointer-events-none relative" style={{ width: size, height: size }} aria-hidden />
  );
}
