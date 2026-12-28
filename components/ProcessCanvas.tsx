"use client";

import { useT } from "@/components/Locale";
import { SectionLabel } from "@/components/SectionLabel";
import { DotCircle } from "@/components/DotCircle";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

type P3 = [number, number, number];

const N = 720;

const STEPS = [
  {
    title: "Brief &",
    accent: "Structure",
    body: "Goals, sitemap and copy outlined before a single pixel is drawn, so the project starts with a clear direction.",
    tags: ["Discovery", "Sitemap", "Content"],
  },
  {
    title: "Visual",
    accent: "Design",
    body: "Layout, type and colour shaped into a system that feels like your brand, on desktop and mobile.",
    tags: ["UI design", "Type", "Prototype"],
  },
  {
    title: "Clean",
    accent: "Build",
    body: "Fast, accessible code, written clean so it is easy to edit, extend and hand over without surprises.",
    tags: ["Next.js", "WordPress", "Apps"],
  },
  {
    title: "Launch &",
    accent: "Polish",
    body: "Everything gets tested on real devices, tuned for speed and checked for the details. I click every button, squish every screen size and chase every crooked pixel, so your visitors never find the bugs before I do. Then we press the big red launch button.",
    tags: ["Bug hunting", "Pixel nitpicking", "Speed", "SEO"],
  },
  {
    title: "Keep it",
    accent: "Growing",
    body: "After go-live we settle into a rhythm: a regular check-in, quick fixes and small improvements, so the work keeps paying off.",
    tags: ["Check-ins", "Iteration", "Retainer"],
  },
] as const;

/* ---------- shape generators (all roughly within a radius of 1) ---------- */

function fill(gen: (t: number) => P3): P3[] {
  return Array.from({ length: N }, (_, i) => gen(i / N));
}

function along(points: P3[], t: number): P3 {
  // point at fraction t along a closed polyline made of segments
  const segs = points.length / 2;
  const f = t * segs;
  const i = Math.min(Math.floor(f), segs - 1);
  const k = f - i;
  const a = points[i * 2];
  const b = points[i * 2 + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function cube(): P3[] {
  const s = 0.62;
  const v: P3[] = [];
  for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) v.push([x, y, z]);
  const edges: P3[] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = (v[i][0] !== v[j][0] ? 1 : 0) + (v[i][1] !== v[j][1] ? 1 : 0) + (v[i][2] !== v[j][2] ? 1 : 0);
      if (d === 1) edges.push(v[i], v[j]);
    }
  return fill((t) => along(edges, t));
}

function weighted(edges: P3[], t: number): P3 {
  // point at fraction t along segments, weighted by segment length (even density)
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i];
    const b = edges[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    lens.push(l);
    total += l;
  }
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(1, d / lens[i]);
      const a = edges[i * 2];
      const b = edges[i * 2 + 1];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
    d -= lens[i];
  }
  return edges[0];
}

/** Stack of three wireframe page layouts: header, image block, text lines. */
function layers(): P3[] {
  const edges: P3[] = [];
  const rect = (x0: number, y0: number, x1: number, y1: number, z: number) => {
    edges.push([x0, y0, z], [x1, y0, z], [x1, y0, z], [x1, y1, z], [x1, y1, z], [x0, y1, z], [x0, y1, z], [x0, y0, z]);
  };
  const line = (x0: number, x1: number, y: number, z: number) => edges.push([x0, y, z], [x1, y, z]);
  for (const z of [-0.5, 0, 0.5]) {
    rect(-0.5, -0.68, 0.5, 0.68, z); // page frame
    rect(-0.42, 0.5, 0.42, 0.6, z); // header bar
    rect(-0.42, -0.02, 0.42, 0.4, z); // image block
    edges.push([-0.42, -0.02, z], [0.42, 0.4, z]); // image placeholder cross
    edges.push([-0.42, 0.4, z], [0.42, -0.02, z]);
    line(-0.42, 0.3, -0.18, z); // text lines
    line(-0.42, 0.42, -0.32, z);
    line(-0.42, 0.12, -0.46, z);
    rect(-0.42, -0.62, -0.1, -0.54, z); // button
  }
  // vertical connectors between layers at the frame corners
  for (const x of [-0.5, 0.5])
    for (const y of [-0.68, 0.68]) edges.push([x, y, -0.5], [x, y, 0.5]);
  return fill((t) => weighted(edges, t));
}

/** The sitemap tree (home → pages → sub-pages), y up, roughly within x ±0.75, y -0.41..0.65. */
function treeEdges(): P3[] {
  const edges: P3[] = [];
  const rect = (cx: number, cy: number, w: number, h: number, z = 0) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    edges.push([x0, y0, z], [x1, y0, z], [x1, y0, z], [x1, y1, z], [x1, y1, z], [x0, y1, z], [x0, y1, z], [x0, y0, z]);
  };
  const seg = (x0: number, y0: number, x1: number, y1: number, z = 0) => edges.push([x0, y0, z], [x1, y1, z]);
  const treeStart = edges.length;
  // home
  rect(0, 0.42, 0.52, 0.22);
  // pages
  const xs = [-0.5, 0, 0.5];
  for (const x of xs) {
    seg(0, 0.31, 0, 0.18); // trunk
    seg(x, 0.18, x, 0.07); // drop to page
    rect(x, -0.04, 0.34, 0.2);
  }
  seg(-0.5, 0.18, 0.5, 0.18); // bus bar
  // sub-pages under the outer two
  for (const x of [-0.5, 0.5]) {
    seg(x, -0.14, x, -0.26);
    for (const dx of [-0.13, 0.13]) {
      seg(x, -0.26, x + dx, -0.26);
      seg(x + dx, -0.26, x + dx, -0.34);
      rect(x + dx, -0.45, 0.2, 0.16);
    }
  }
  seg(0, -0.14, 0, -0.34);
  rect(0, -0.45, 0.2, 0.16);
  for (let k = treeStart; k < edges.length; k++) edges[k] = [edges[k][0], edges[k][1] + 0.12, edges[k][2]]; // lift the tree
  return edges;
}

/** Site structure: the original cube with the flow chart (sitemap) drawn on its front face. */
function structureCube(): P3[] {
  const s = 0.62;
  const v: P3[] = [];
  for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) v.push([x, y, z]);
  const edges: P3[] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = (v[i][0] !== v[j][0] ? 1 : 0) + (v[i][1] !== v[j][1] ? 1 : 0) + (v[i][2] !== v[j][2] ? 1 : 0);
      if (d === 1) edges.push(v[i], v[j]);
    }
  // flow chart, scaled to sit inside the front face
  const k = 0.72;
  for (const [x, y] of treeEdges()) edges.push([x * k, y * k - 0.08, s]);
  // the brief's text lines at the bottom of that face
  edges.push([-0.45, -0.5, s], [-0.05, -0.5, s], [-0.45, -0.57, s], [0.1, -0.57, s]);
  const flipped = edges.map(([x, y, z]): P3 => [x, -y, z]); // canvas y points down
  return fill((t) => weighted(flipped, t));
}

/** Visual design: the same sheet and the same three pages from the sitemap, now a designed page. */
function designedPage(): P3[] {
  const edges: P3[] = [];
  const seg = (x0: number, y0: number, x1: number, y1: number, z: number) =>
    edges.push([x0, y0, z], [x1, y1, z]);
  const poly = (pts: [number, number][], z: number, close = false) => {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], z);
    if (close) seg(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], z);
  };
  const circle = (cx: number, cy: number, r: number, z: number, n = 24) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, z, true);
  };
  const rrect = (cx: number, cy: number, w: number, h: number, r: number, z: number) => {
    const pts: [number, number][] = [];
    const corner = (ox: number, oy: number, a0: number) => {
      for (let i = 0; i <= 5; i++) {
        const a = a0 + (i / 5) * (Math.PI / 2);
        pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
      }
    };
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    corner(x1 - r, y1 - r, 0);
    corner(x0 + r, y1 - r, Math.PI / 2);
    corner(x0 + r, y0 + r, Math.PI);
    corner(x1 - r, y0 + r, Math.PI * 1.5);
    poly(pts, z, true);
  };

  // the sheet (same footprint as the sitemap's brief), now with rounded corners
  rrect(0, 0, 1.5, 1.5, 0.07, -0.05);

  // nav: logo, links, pill button
  circle(-0.6, 0.62, 0.05, 0);
  seg(-0.25, 0.62, -0.15, 0.62, 0);
  seg(-0.05, 0.62, 0.05, 0.62, 0);
  seg(0.15, 0.62, 0.25, 0.62, 0);
  rrect(0.55, 0.62, 0.24, 0.09, 0.045, 0);

  // hero headline (drawn bold with a double stroke), subline, pill CTA
  for (const [y, len] of [[0.38, 0.84], [0.27, 0.62], [0.16, 0.72]] as const) {
    seg(-0.62, y, -0.62 + len, y, 0);
    seg(-0.62, y - 0.035, -0.62 + len, y - 0.035, 0);
  }
  seg(-0.62, 0.02, -0.14, 0.02, 0);
  rrect(-0.46, -0.1, 0.3, 0.1, 0.05, 0);

  // hero image: rounded frame, sun, mountains — sits in front of the page
  const zi = 0.14;
  rrect(0.5, 0.2, 0.46, 0.5, 0.05, zi);
  circle(0.6, 0.34, 0.06, zi, 16);
  poly([[0.27, -0.05], [0.4, 0.15], [0.48, 0.06], [0.58, 0.2], [0.73, -0.05]], zi);

  // three designed cards = the three pages of the sitemap
  const zc = 0.07;
  for (const x of [-0.48, 0, 0.48]) {
    rrect(x, -0.46, 0.4, 0.44, 0.045, zc);
    circle(x, -0.34, 0.06, zc, 16);
    seg(x - 0.14, -0.47, x + 0.14, -0.47, zc);
    seg(x - 0.14, -0.55, x + 0.06, -0.55, zc);
  }
  const flipped = edges.map(([x, y, z]): P3 => [x, -y, z]); // canvas y points down
  return fill((t) => weighted(flipped, t));
}

function sphere(): P3[] {
  const g = Math.PI * (3 - Math.sqrt(5));
  return fill((t) => {
    const y = 1 - 2 * t;
    const r = Math.sqrt(1 - y * y);
    const a = g * t * N;
    return [Math.cos(a) * r * 0.85, y * 0.85, Math.sin(a) * r * 0.85];
  });
}

/** A rocket with fins, a porthole, a jittery flame and one stubborn bug hitching a ride. */
function rocket(): P3[] {
  const edges: P3[] = [];
  const profile = (y: number) =>
    y < 0.35 ? (y < -0.55 ? 0.22 : 0.28) : 0.28 * Math.sqrt(Math.max(0, 1 - ((y - 0.35) / 0.62) ** 2));
  const ringYs = [-0.55, -0.4, -0.2, 0, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9];
  const SEG = 20;
  const pt = (r: number, a: number, y: number): P3 => [Math.cos(a) * r, y, Math.sin(a) * r];
  for (const y of ringYs) {
    const r = profile(y);
    for (let i = 0; i < SEG; i++) edges.push(pt(r, (i / SEG) * Math.PI * 2, y), pt(r, ((i + 1) / SEG) * Math.PI * 2, y));
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    for (let i = 0; i < ringYs.length - 1; i++)
      edges.push(pt(profile(ringYs[i]), a, ringYs[i]), pt(profile(ringYs[i + 1]), a, ringYs[i + 1]));
  }
  // fins
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
    edges.push(pt(0.28, a, -0.05), pt(0.66, a, -0.78));
    edges.push(pt(0.66, a, -0.78), pt(0.22, a, -0.55));
    edges.push(pt(0.28, a, -0.05), pt(0.22, a, -0.55));
  }
  // porthole (circle facing +x)
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    edges.push([0.3, 0.2 + Math.cos(a0) * 0.09, Math.sin(a0) * 0.09], [0.3, 0.2 + Math.cos(a1) * 0.09, Math.sin(a1) * 0.09]);
  }
  // jittery flame
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const p0 = pt(0.18, a, -0.55);
    const p1 = pt(0.1, a + 0.4, -0.78);
    const p2 = pt(0.13, a - 0.3, -0.92);
    const tip: P3 = [0, -1.12, 0];
    edges.push(p0, p1, p1, p2, p2, tip);
  }
  // bug on the side: body rings, legs, antennae
  const bx = 0.43;
  const by = 0.5;
  const bz = 0.12;
  for (let i = 0; i < 14; i++) {
    const a0 = (i / 14) * Math.PI * 2;
    const a1 = ((i + 1) / 14) * Math.PI * 2;
    edges.push([bx + Math.cos(a0) * 0.1, by + Math.sin(a0) * 0.08, bz], [bx + Math.cos(a1) * 0.1, by + Math.sin(a1) * 0.08, bz]);
    edges.push([bx + Math.cos(a0) * 0.06, by, bz + Math.sin(a0) * 0.06], [bx + Math.cos(a1) * 0.06, by, bz + Math.sin(a1) * 0.06]);
  }
  for (const dy of [-0.05, 0, 0.05]) {
    edges.push([bx, by + dy, bz], [bx + 0.04, by + dy - 0.09, bz + 0.08]);
    edges.push([bx, by + dy, bz], [bx + 0.04, by + dy - 0.09, bz - 0.08]);
  }
  edges.push([bx - 0.08, by + 0.05, bz], [bx - 0.14, by + 0.16, bz + 0.03]);
  edges.push([bx - 0.08, by + 0.05, bz], [bx - 0.14, by + 0.16, bz - 0.03]);
  const flipped = edges.map(([x, y, z]): P3 => [x, -y, z]); // canvas y points down: nose up
  return fill((t) => weighted(flipped, t));
}

function helix(): P3[] {
  return fill((t) => {
    const strand = t < 0.5 ? 0 : Math.PI;
    const k = (t < 0.5 ? t : t - 0.5) * 2;
    const a = k * Math.PI * 6 + strand;
    return [Math.cos(a) * 0.5, (k - 0.5) * 1.7, Math.sin(a) * 0.5];
  });
}

const SHAPES = [structureCube, designedPage, sphere, rocket, helix];

/* ---------- component ---------- */

// Position moves slow-fast-slow so the slide reads; opacity and blur run on quicker clocks of their own
const SLIDE = [0.65, 0, 0.35, 1] as const;

export function ProcessCanvas() {
  const t = useT();
  /** the second line of a step's title; a "process: " entry in the Hebrew copy wins over the shared word, so "Design" here can differ from "Design" elsewhere */
  const accent = (word: string) => {
    const own = t(`process: ${word}`);
    return own === `process: ${word}` ? t(word) : own;
  };
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(0);
  const progressRef = useRef(0);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  // the first step waits until the section is arriving on screen, so its entrance is seen
  const arriving = useInView(sectionRef, { once: true, margin: "0px 0px -35% 0px" });
  const entered = arriving || !!reduce;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    progressRef.current = p;
    const s = Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length)));
    if (s !== stepRef.current) {
      stepRef.current = s;
      setStep(s);
    }
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const targets = SHAPES.map((fn) => fn());
    const cur: P3[] = targets[0].map((p) => [...p] as P3);
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let lastStep = -1;
    let buildStart = 0;
    let planarW = 1; // 1 = flat drawing (gentle swing), 0 = 3D object (full spin)
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) lastStep = -1; // redraw the structure from scratch each time it scrolls into view
    });
    io.observe(canvas);

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible && !reduce) return;
      const tgt = targets[stepRef.current];
      // Steps 0-1 (the sitemap, then the designed page) draw themselves: points appear in path order,
      // then it stays drawn (replays when it scrolls into view again).
      if (stepRef.current !== lastStep) {
        lastStep = stepRef.current;
        buildStart = time;
      }
      let limit = N;
      if (stepRef.current <= 1 && !reduce) {
        const cycle = time - buildStart;
        const t = Math.min(1, cycle / 2400);
        const eased = 1 - Math.pow(1 - t, 2);
        limit = Math.max(1, Math.floor(eased * N));
      }
      const ease = reduce ? 1 : 0.07;
      for (let i = 0; i < N; i++) {
        cur[i][0] += (tgt[i][0] - cur[i][0]) * ease;
        cur[i][1] += (tgt[i][1] - cur[i][1]) * ease;
        cur[i][2] += (tgt[i][2] - cur[i][2]) * ease;
      }

      // Scrolling turns the shape; flat drawings only sway gently on their own,
      // 3D shapes also keep spinning.
      planarW += ((stepRef.current <= 1 ? 1 : 0) - planarW) * 0.05;
      const idle =
        Math.sin(time * 0.0006) * 0.3 * planarW +
        ((time * 0.00035) % (Math.PI * 2)) * (1 - planarW);
      // one full turn per step: each shape comes round to face front right as it morphs into the next
      const angle = reduce ? 0.6 : idle + progressRef.current * STEPS.length * Math.PI * 2;
      const tilt = 0.45;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const scale = Math.min(w, h) * 0.4;
      const cx = w / 2;
      const cy = h * 0.57;

      ctx.clearRect(0, 0, w, h);
      const pts: [number, number, number][] = [];
      for (let i = 0; i < N; i++) {
        const [x, y, z] = cur[i];
        const x1 = x * ca - z * sa;
        const z1 = x * sa + z * ca;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        const persp = 1 / (1.9 - z2 * 0.55);
        const px = cx + x1 * scale * persp * 1.9;
        const py = cy + y2 * scale * persp * 1.9;
        pts.push([px, py, z2]);
      }
      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      for (let i = 0; i < limit; i++) {
        const [px, py, pz] = pts[i];
        const depth = (pz + 1) / 2; // 0 far .. 1 near
        ctx.globalAlpha = 0.25 + depth * 0.75;
        const r = 0.8 + depth * 1.3;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // thin connecting lines between neighbouring points on the path
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let i = 0; i < limit - 1; i += 2) {
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduce]);

  const s = STEPS[step];

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative left-1/2 z-10 h-[500vh] w-screen max-w-[100vw] -translate-x-1/2 rtl:left-auto rtl:right-1/2 rtl:translate-x-1/2 bg-brand text-primary"
    >
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div className="mx-auto grid h-full max-w-7xl grid-cols-12 px-6 pb-8 pt-28 md:px-12 md:pt-32 lg:px-20 xl:px-24">
          <div className="relative z-10 col-span-12 flex items-start sm:col-span-6 sm:col-start-7 lg:col-span-5 lg:col-start-8">
            <SectionLabel className="font-sans text-[13px] rtl:text-[15px] font-normal tracking-[0.16em]">
              {t("my process")}<DotCircle size={16} gap={1.7} dot={0.6} className="ms-3 relative -top-px inline-block align-middle text-white" />
            </SectionLabel>
          </div>

          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute end-0 top-10 h-[42%] w-[68%] sm:inset-y-0 sm:end-auto sm:start-0 sm:h-full sm:w-[58%]"
          />

          <div className="relative z-10 col-span-12 flex flex-col justify-end gap-6 self-end pb-6 sm:col-span-6 sm:col-start-7 sm:self-center sm:pb-0 lg:col-span-5 lg:col-start-8">
            {/* Old and new text share one cell: the old drifts up and blurs out while the new rises in and sharpens */}
            <div className="grid">
            {/* Invisible copies of every step keep the cell as tall as the tallest one, so nothing shifts when a step leaves */}
            {STEPS.map((item, n) => (
              <div key={item.title} aria-hidden="true" className="invisible col-start-1 row-start-1 flex flex-col gap-6">
                <span className="label text-[13px] font-normal rtl:text-[15px] text-white/75">{t("Step")} {n + 1}</span>
                <h3 className="text-5xl font-semibold rtl:font-extrabold leading-[0.95] tracking-[-0.045em] md:text-6xl lg:text-7xl">
                  {t(item.title)}
                  <br />
                  <span className="accent text-white/75 text-[1.15em] tracking-tight rtl:tracking-normal">{accent(item.accent)}</span>
                </h3>
                <p className="max-w-md text-base font-normal leading-relaxed md:text-lg">{t(item.body)}</p>
                <ul className="flex flex-wrap gap-2">
                  {item.tags.map((g) => (
                    <li key={g} className="tag">{t(g)}</li>
                  ))}
                </ul>
              </div>
            ))}
            <AnimatePresence>
              {entered && (
              <motion.div
                key={step}
                className="col-start-1 row-start-1 flex flex-col gap-6"
                initial="hidden"
                animate="show"
                exit="out"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
                  out: { transition: { staggerChildren: 0.04 } },
                }}
              >
                <motion.span
                  className="label text-[13px] font-normal rtl:text-[15px] text-white/75"
                  variants={{
                    hidden: { opacity: 0, y: 40, filter: "blur(12px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { y: { duration: 1, ease: SLIDE }, opacity: { duration: 0.7, ease: "easeOut" }, filter: { duration: 0.8, ease: "easeOut" } } },
                    out: { opacity: 0, y: -40, filter: "blur(12px)", transition: { y: { duration: 0.8, ease: SLIDE }, opacity: { duration: 0.55, ease: "easeIn" }, filter: { duration: 0.6, ease: "easeIn" } } },
                  }}
                >
                  {t("Step")} {step + 1}
                </motion.span>
                <motion.h3
                  className="text-5xl font-semibold rtl:font-extrabold leading-[0.95] tracking-[-0.045em] md:text-6xl lg:text-7xl"
                  variants={{
                    hidden: { opacity: 0, y: 150, filter: "blur(16px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { y: { duration: 1, ease: SLIDE }, opacity: { duration: 0.7, ease: "easeOut" }, filter: { duration: 0.8, ease: "easeOut" } } },
                    out: { opacity: 0, y: -150, filter: "blur(16px)", transition: { y: { duration: 0.8, ease: SLIDE }, opacity: { duration: 0.55, ease: "easeIn" }, filter: { duration: 0.6, ease: "easeIn" } } },
                  }}
                >
                  {t(s.title)}
                  <br />
                  <span className="accent text-white/75 text-[1.15em] tracking-tight rtl:tracking-normal">
                    {accent(s.accent)}
                  </span>
                </motion.h3>
                <motion.p
                  className="max-w-md text-base font-normal leading-relaxed md:text-lg"
                  variants={{
                    hidden: { opacity: 0, y: 115, filter: "blur(12px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { y: { duration: 1, ease: SLIDE }, opacity: { duration: 0.7, ease: "easeOut" }, filter: { duration: 0.8, ease: "easeOut" } } },
                    out: { opacity: 0, y: -115, filter: "blur(12px)", transition: { y: { duration: 0.8, ease: SLIDE }, opacity: { duration: 0.55, ease: "easeIn" }, filter: { duration: 0.6, ease: "easeIn" } } },
                  }}
                >
                  {t(s.body)}
                </motion.p>
                <motion.ul
                  className="flex flex-wrap gap-2"
                  variants={{
                    hidden: { opacity: 0, y: 80, filter: "blur(10px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { y: { duration: 1, ease: SLIDE }, opacity: { duration: 0.7, ease: "easeOut" }, filter: { duration: 0.8, ease: "easeOut" } } },
                    out: { opacity: 0, y: -80, filter: "blur(10px)", transition: { y: { duration: 0.8, ease: SLIDE }, opacity: { duration: 0.55, ease: "easeIn" }, filter: { duration: 0.6, ease: "easeIn" } } },
                  }}
                >
                  {s.tags.map((tag) => (
                    <li
                      key={tag}
                      className="tag"
                    >
                      {t(tag)}
                    </li>
                  ))}
                </motion.ul>
              </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
