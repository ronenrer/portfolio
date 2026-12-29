const DURATION = 1000;
// the old elements start leaving this long before the wipe sets off, so they have time to swirl out
const LEAD = 150;
const STEPS = 24;

// quintic in-out, so the wipe creeps in at first, giving the old elements time to swirl away before it reaches them, sweeps through the middle and settles
const ease = (t: number) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2);

/**
 * A slanted edge sweeping across the screen: at `t` = 0 nothing of the new page shows, at 1 all of it does.
 * `flip` runs it from the right instead of the left.
 */
const slantOf = (width: number) => width * 0.28;
const edgeAt = (t: number, width: number) => -slantOf(width) + ease(t) * (width + slantOf(width));
function wipe(t: number, width: number, height: number, flip: boolean) {
  const slant = slantOf(width);
  const edge = edgeAt(t, width);
  const pts = [
    [0, 0],
    [edge + slant, 0],
    [edge, height],
    [0, height],
  ].map(([x, y]) => `${(flip ? width - x : x).toFixed(1)}px ${y}px`);
  return `polygon(${pts.join(",")})`;
}


// What leaves with the wipe: a few big blocks of the sections on screen (each a layer of its own in the old picture).
// Dozens of small layers made the transition stutter, so the page is cut into blocks, not into every word.
type Piece = { el: HTMLElement; name: string; cx: number; cy: number; left: number; top: number; right: number };
const MAX_PIECES = 12;

/** The blocks of a section's content: its wrapper's children, going down while there is a single wrapper. */
function blocksOf(section: HTMLElement, visible: (el: HTMLElement) => boolean): HTMLElement[] {
  let wrap: HTMLElement = section;
  for (let n = 0; n < 4; n++) {
    const kids = Array.from(wrap.children).filter((c): c is HTMLElement => c instanceof HTMLElement && visible(c));
    if (kids.length === 1 && !kids[0].matches("h1,h2,h3,p,img,svg,figure")) wrap = kids[0];
    else break;
  }
  return Array.from(wrap.children).filter((c): c is HTMLElement => c instanceof HTMLElement && visible(c));
}

/** Give each block of content on screen its own layer in the old picture, so it can leave on its own, apart from the background. */
function namePieces(): Piece[] {
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const out: Piece[] = [];
  const onScreen = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 12 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return false;
    if (typeof el.checkVisibility === "function" && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    return getComputedStyle(el).position !== "fixed";
  };
  document.querySelectorAll<HTMLElement>("main section").forEach((section) => {
    if (section.parentElement?.closest("main section")) return; // only the outer sections
    if (!onScreen(section)) return;
    blocksOf(section, onScreen).forEach((c) => {
      if (out.length >= MAX_PIECES || !(c instanceof HTMLElement) || !onScreen(c)) return;
      if (c.closest("header, nav, .holder, .logo, .site-menu")) return;
      const r = c.getBoundingClientRect();
      const name = `leaving-${out.length}`;
      c.style.viewTransitionName = name;
      out.push({ el: c, name, cx: r.left + r.width / 2, cy: r.top + r.height / 2, left: r.left, top: r.top, right: r.right });
    });
  });
  return out;
}


/**
 * The blocks of the section being opened come in the way the old ones left: from the side the wipe comes from,
 * twisting a little and fading up, one after the other, so the two pages read as one continuous movement.
 */
function swirlIn(id: string, flip: boolean, plain = false) {
  requestAnimationFrame(() => {
    const section = document.getElementById(id);
    if (!section) return;
    const vh = window.innerHeight;
    const W = window.innerWidth;
    const dir = flip ? -1 : 1;
    const blocks = blocksOf(section, (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 24 && r.height > 12 && r.bottom > 0 && r.top < vh;
    }).slice(0, MAX_PIECES);
    blocks.forEach((el, i) => {
      const turn = (i % 2 ? -1 : 1) * (2 + (i % 5) * 1.2);
      const lift = Math.sin(i * 1.7) * 26;
      const frames = Array.from({ length: 9 }, (_, k) => {
        const t = k / 8;
        const e = 1 - Math.pow(1 - t, 3); // arrives quickly, settles gently
        const left = 1 - e;
        return {
          transform: `translate(${(-dir * W * 0.2 * left).toFixed(1)}px, ${(Math.sin(left * Math.PI * 1.3) * lift).toFixed(1)}px) rotate(${(-dir * turn * left).toFixed(2)}deg)`,
          opacity: Math.min(1, e * 1.25),
          offset: t,
        };
      });
      // each block starts as the wipe's edge reaches it, so the movement is seen as the page is uncovered
      const r = el.getBoundingClientRect();
      const reach = flip ? W - r.right : r.left;
      let tc = 1;
      for (let k = 0; k <= 200; k++) {
        if (edgeAt(k / 200, W) + slantOf(W) / 2 >= reach) {
          tc = k / 200;
          break;
        }
      }
      // with no wipe to follow the blocks simply come in one after the other
      const delay = plain ? i * 70 : Math.max(0, tc * DURATION - 120) + i * 25;
      el.animate(frames, { duration: 850, delay, easing: "linear", fill: "backwards" });
    });
  });
}

/**
 * Right after a jump the mobile browser may still change its toolbars, which resizes the viewport and shifts the page.
 * For a moment the target stays pinned to the top of the screen, until the reader touches or scrolls the page.
 */
function pinAfterJump(top: number, id?: string) {
  const until = performance.now() + 2500;
  let live = true;
  const stop = () => {
    live = false;
    ["touchstart", "wheel", "pointerdown", "keydown"].forEach((e) => window.removeEventListener(e, stop));
  };
  ["touchstart", "wheel", "pointerdown", "keydown"].forEach((e) => window.addEventListener(e, stop, { passive: true }));
  // the browser takes the colour for its status bar from the page when it scrolls: a nudge of a pixel makes it look again
  // now that the menu (a light sheet) has gone, instead of keeping the menu's colour
  const nudge = () => {
    if (!live) return;
    const el = id ? document.getElementById(id) : null;
    const want = el ? el.getBoundingClientRect().top + window.scrollY : top;
    window.scrollTo({ top: want + 1, behavior: "instant" });
    requestAnimationFrame(() => live && window.scrollTo({ top: want, behavior: "instant" }));
  };
  window.setTimeout(nudge, 80);
  window.setTimeout(nudge, 700);
  const tick = () => {
    if (!live) return;
    if (performance.now() > until) return stop();
    const el = id ? document.getElementById(id) : null;
    const want = el ? el.getBoundingClientRect().top + window.scrollY : top;
    if (Math.abs(window.scrollY - want) > 1) window.scrollTo({ top: want, behavior: "instant" });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** "?debug" in the address: a small live log on screen, for working out what a phone does around a menu jump. */
function debugJump(id: string | undefined, top: number): (what: string) => void {
  if (!/[?&]debug\b/.test(window.location.search)) return () => {};
  let box = document.getElementById("jump-debug");
  if (!box) {
    box = document.createElement("pre");
    box.id = "jump-debug";
    box.style.cssText =
      "position:fixed;left:0;right:0;bottom:0;z-index:99999;margin:0;padding:6px 8px;max-height:46vh;overflow:hidden;background:rgba(0,0,0,.82);color:#7CFC7C;font:10px/1.35 ui-monospace,monospace;pointer-events:none;white-space:pre-wrap";
    document.body.appendChild(box);
  }
  const lines: string[] = [];
  const t0 = performance.now();
  const snap = () => {
    const el = id ? document.getElementById(id) : null;
    const vv = window.visualViewport;
    const menu = document.querySelector<HTMLElement>(".site-menu");
    const band = menu ? getComputedStyle(menu, "::before").backgroundColor : "-";
    return `y=${Math.round(window.scrollY)} want=${Math.round(top)} sec=${el ? Math.round(el.getBoundingClientRect().top) : "-"} ih=${window.innerHeight} vv=${vv ? Math.round(vv.height) : "-"}/${vv ? Math.round(vv.offsetTop) : "-"} html=${getComputedStyle(document.documentElement).backgroundColor} meta=${document.querySelector('meta[name="theme-color"]')?.getAttribute("content") ?? "-"} band=${band} open=${menu?.dataset.open ? 1 : 0}`;
  };
  const log = (what: string) => {
    lines.push(`${String(Math.round(performance.now() - t0)).padStart(5)} ${what} ${snap()}`);
    box!.textContent = lines.slice(-18).join("\n");
  };
  log("start");
  const on = (target: EventTarget, name: string) => target.addEventListener(name, () => log(name));
  const stops: Array<() => void> = [];
  ["section-jump", "section-replay", "resize"].forEach((n) => {
    const f = () => log(n);
    window.addEventListener(n, f);
    stops.push(() => window.removeEventListener(n, f));
  });
  if (window.visualViewport) {
    const f = () => log("vv-resize");
    window.visualViewport.addEventListener("resize", f);
    stops.push(() => window.visualViewport?.removeEventListener("resize", f));
  }
  void on;
  const iv = window.setInterval(() => log("tick"), 800);
  // which element moves, and when: every heading, paragraph, image and button of the section, checked every 50ms
  const prevPos = new Map<Element, [number, number]>();
  const prevOp = new Map<Element, number>();
  const watch = window.setInterval(() => {
    const sec = id ? document.getElementById(id) : null;
    if (!sec) return;
    const running = document.getAnimations().filter((a) => a.playState === "running").length;
    let n = 0;
    let first = "";
    let maxd = 0;
    let pops = 0;
    let popEl = "";
    sec.querySelectorAll("h1,h2,h3,p,img,svg,a,button,li").forEach((el, k) => {
      if (k > 60) return;
      const r = el.getBoundingClientRect();
      const before = prevPos.get(el);
      const cs = getComputedStyle(el);
      const seen = cs.visibility === "hidden" ? 0 : Number(cs.opacity);
      const was = prevOp.get(el);
      prevOp.set(el, seen);
      if (was !== undefined && Math.abs(seen - was) > 0.25) {
        pops++;
        popEl = `${el.tagName}"${(el.textContent || "").trim().slice(0, 10)}" ${was.toFixed(1)}>${seen.toFixed(1)}`;
      }
      prevPos.set(el, [r.top, r.left]);
      if (!before) return;
      const d = Math.max(Math.abs(r.top - before[0]), Math.abs(r.left - before[1]));
      if (d > 0.5) {
        n++;
        if (d > maxd) {
          maxd = d;
          first = `${el.tagName}"${(el.textContent || "").trim().slice(0, 10)}"`;
        }
      }
    });
    if (pops && performance.now() - t0 > 900) {
      lines.push(`${String(Math.round(performance.now() - t0)).padStart(5)} POP n=${pops} ${popEl} anim=${running}`);
      box!.textContent = lines.slice(-18).join("\n");
    }
    if (n && performance.now() - t0 > 1200) {
      lines.push(`${String(Math.round(performance.now() - t0)).padStart(5)} MOVE n=${n} max=${maxd.toFixed(1)} ${first} anim=${running}`);
      box!.textContent = lines.slice(-18).join("\n");
    }
  }, 50);
  window.setTimeout(() => {
    window.clearInterval(iv);
    window.clearInterval(watch);
    stops.forEach((f) => f());
    log("end");
  }, 6500);
  return log;
}

/** Jump to a scroll position, revealing it with a diagonal wipe instead of scrolling there. */
export function windowTo(top: number, section?: HTMLElement | null) {
  const dlog = debugJump(section?.id, top);
  const flip = top < window.scrollY; // going back up the page, the wipe comes from the other side
  // The section's contents stay out of sight while the wipe reveals its background, then are mounted afresh,
  // so their entrance animations play after the wipe, as if the reader had scrolled there.
  const replays = !!section && top > 0;
  let held: HTMLElement[] = [];
  const jump = () => {
    window.scrollTo({ top, behavior: "instant" });
    // lets the menu strip take the new section's colour before the new frame is captured, with no fade
    document.documentElement.dataset.jump = "1";
    window.dispatchEvent(new CustomEvent("section-jump", { detail: { section } }));
    requestAnimationFrame(() => requestAnimationFrame(() => delete document.documentElement.dataset.jump));
    if (replays && section) {
      document.documentElement.dataset.wipe = "1";
      held = Array.from(section.children) as HTMLElement[];
      held.forEach((el) => (el.style.visibility = "hidden"));
    }
  };
  let replayed = false;
  let plainIn = false;
  const replay = () => {
    if (replayed) return;
    replayed = true;
    delete document.documentElement.dataset.wipe;
    if (!replays || !section || !held.length) return;
    (window as unknown as { __sectionReplayAt?: number }).__sectionReplayAt = performance.now();
    const detail = { id: section.id, handled: false };
    window.dispatchEvent(new CustomEvent("section-replay", { detail }));
    // a page that cannot replay just shows what it had
    if (!detail.handled) held.forEach((el) => (el.style.visibility = ""));
    held = [];
    swirlIn(section.id, flip, plainIn);
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // browsers without view transitions just jump; "?novt" in the address does the same, to tell whether the transition is what upsets a phone
  const noVt = /[?&]novt\b/.test(window.location.search);
  // On iPhone and iPad the transition's frozen picture of the new page does not sit exactly where the live page does, so when the
  // transition ends everything on screen jumps by a few points. There the page jumps at once and the section's contents come in
  // by themselves, with no wipe ("?vt" in the address brings the wipe back, to compare).
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const plainJump = ios && !/[?&]vt\b/.test(window.location.search) && !noVt && !reduce;
  if (plainJump) {
    plainIn = true;
    jump();
    // two frames, so the page is laid out in its new place before the contents come in
    requestAnimationFrame(() => requestAnimationFrame(replay));
    pinAfterJump(top, section?.id);
    return;
  }
  if (reduce || noVt || !("startViewTransition" in document)) {
    window.scrollTo({ top, behavior: "instant" });
    window.dispatchEvent(new Event("section-jump"));
    return;
  }
  // with the phone menu up, the old page is hidden behind it: its blocks must not break away over the menu
  const pieces = document.querySelector(".sheet[data-open]") ? [] : namePieces();
  const transition = document.startViewTransition(() => {
    // the old picture has been taken: the names go, so nothing in the new page is paired with them
    pieces.forEach((p) => (p.el.style.viewTransitionName = ""));
    jump();
  });
  transition.finished.then(replay, replay);
  transition.ready.then(() => dlog("vt-ready")).catch(() => {});
  transition.finished.then(() => dlog("vt-finished")).catch(() => {});
  transition.finished.then(() => pinAfterJump(top, section?.id), () => {});
  transition.ready
    .then(() => {
      // the new page is live under the wipe, so its entrances start as the wipe sets off, not after it
      setTimeout(replay, LEAD);
      const w = window.innerWidth;
      const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS;
        return { clipPath: wipe(t, w, window.innerHeight, flip), offset: t };
      });
      // the background of the page being left stays put; its elements break away one by one in the direction of the
      // wipe, twisting as they go like the dots of the swirl, the ones nearest the wipe's start first
      const dir = flip ? -1 : 1;
      const W = window.innerWidth;
      pieces.forEach((p, i) => {
        // when the wipe's slanted edge first reaches the side of the element it comes from: the element has gone by then,
        // so it never lies on top of the new page (and there is nothing to clip while it moves)
        const reach = flip ? W - p.right : p.left;
        let tc = 1;
        for (let k = 0; k <= 200; k++) {
          if (edgeAt(k / 200, W) + slantOf(W) >= reach) {
            tc = k / 200;
            break;
          }
        }
        const life = LEAD + Math.min(DURATION * 0.75, Math.max(200, tc * DURATION * 0.95));
        const turn = (i % 2 ? 1 : -1) * (2 + (i % 5) * 1.2);
        const lift = Math.sin(i * 1.7) * 26;
        const frames2 = Array.from({ length: 9 }, (_, k) => {
          const t = k / 8;
          const e = t * t * (3 - 2 * t);
          const swirl = Math.sin(t * Math.PI * 1.3) * lift;
          return {
            transform: `translate(${(dir * W * 0.2 * e).toFixed(1)}px, ${swirl.toFixed(1)}px) rotate(${(dir * turn * e).toFixed(2)}deg)`,
            opacity: Math.max(0, 1 - Math.pow(t, 1.3) * 1.15),
            offset: t,
          };
        });
        document.documentElement.animate(frames2, {
          duration: life,
          easing: "linear",
          fill: "both",
          pseudoElement: `::view-transition-old(${p.name})`,
        });
      });
      // linear between keyframes: the easing is already in the frames
      document.documentElement.animate(frames, {
        duration: DURATION,
        delay: LEAD,
        easing: "linear",
        fill: "both",
        pseudoElement: "::view-transition-new(root)",
      });
    })
    // a skipped transition (hidden tab, a second click) has already jumped
    .catch(() => {});
}

/** Open the section with this id through the window. False if the page has no such section. */
export function goToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return false;
  // land on the section's own top edge: the bar floats over its padding, with none of the previous section showing
  windowTo(element.getBoundingClientRect().top + window.scrollY, element);
  return true;
}
