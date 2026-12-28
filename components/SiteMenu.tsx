"use client";

import { useT } from "@/components/Locale";
import { useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { MobileMenu } from "@/components/MobileMenu";
import { Navbar } from "@/components/Navbar";
import { useMenuSections } from "@/components/useMenuSections";
import { goToSection } from "@/lib/window-to";
import "./site-menu.css";

/** Where the logotype and the menu button sit, to look at what is behind each. */
const CORNERS = {
  left: () => ({ x: 44, y: 48 }),
  right: () => ({ x: document.documentElement.clientWidth - 48, y: 48 }),
};

/** The colour of the page behind this point: the first background that is solid enough. */
function colorBehind(
  { x, y }: { x: number; y: number },
  ctx: CanvasRenderingContext2D,
  // the section a jump is landing on: while the jump plays, hit-testing cannot see the page, so its own
  // background (or the first one above it) is what the point is over
  within?: Element | null,
): [number, number, number] | null {
  const stack: Element[] = [];
  if (within) for (let el: Element | null = within; el; el = el.parentElement) stack.push(el);
  for (const el of within ? stack : document.elementsFromPoint(x, y)) {
    if (el.closest("[data-site-menu]")) continue;
    // painted to one pixel, so any colour syntax the browser reports can be read back
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "transparent";
    ctx.fillStyle = getComputedStyle(el).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a > 127) return [r, g, b];
  }
  return null;
}

/** Is a view transition (the section jump) playing? */
function inTransition() {
  try {
    return document.documentElement.matches(":active-view-transition");
  } catch {
    return false; // browsers without the selector
  }
}

/** Is a colour close to the brand red, where a red dot would vanish? */
const isRedish = ([r, g, b]: [number, number, number]) => r > 190 && g < 140 && b < 140;

/** Is a colour dark enough to need white on top of it? */
const isDarkColor = (c: [number, number, number] | null) => !!c && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 150;

const isDark = (point: { x: number; y: number }, ctx: CanvasRenderingContext2D, within?: Element | null) =>
  isDarkColor(colorBehind(point, ctx, within));

/**
 * The menu, closed to a button on every part of the page; the bar only comes out when it is asked for.
 * `flat` opens it without a border, shadow or blur, painted in the colour of the section it is over.
 */
export function SiteMenu({ flat = false, tagline = false }: { flat?: boolean; tagline?: boolean } = {}) {
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  // `left` is behind the logotype and `right` behind the button, as laid out left to right
  const [dark, setDark] = useState({ left: true, right: true });
  // the hero already says "RER." large, so the corner logotype waits until it has scrolled away
  const [overHero, setOverHero] = useState(true);
  // the section's own colour, read at the page edge and a little below the strip so its fade is under way as the section arrives
  const [bar, setBar] = useState<{ color: string; dark: boolean; red: boolean } | null>(null);
  const sections = useMenuSections(true);
  const close = () => setMenuOpen(false);

  // the phone menu fills the screen, so the page behind it holds still
  useEffect(() => {
    if (!menuOpen || !window.matchMedia("(width < 48rem)").matches) return;
    // held with listeners, not `overflow: hidden` on the page: toggling that around the section jump could leave a phone's page stuck
    const hold = (e: Event) => {
      const sheet = e.target instanceof Element ? e.target.closest(".sheet") : null;
      if (sheet && sheet.scrollHeight > sheet.clientHeight) return;
      e.preventDefault();
    };
    document.addEventListener("touchmove", hold, { passive: false });
    document.addEventListener("wheel", hold, { passive: false });
    return () => {
      document.removeEventListener("touchmove", hold);
      document.removeEventListener("wheel", hold);
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    let raf = 0;
    const read = (jumping = false, within?: Element | null) => {
      raf = 0;
      const hero = document.getElementById("hero");
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > (flat ? 64 : CORNERS.left().y));
      if (!ctx) return;
      // while a section jump plays, hit-testing only sees the transition itself: keep what the jump set
      if (!jumping && inTransition()) return;
      // right-to-left pages put the logotype and the button on each other's sides
      const rtl = document.documentElement.dir === "rtl";
      const left = isDark(rtl ? CORNERS.right() : CORNERS.left(), ctx, within);
      const right = isDark(rtl ? CORNERS.left() : CORNERS.right(), ctx, within);
      setDark((d) => (d.left === left && d.right === right ? d : { left, right }));
      // on phones the browser paints its status bar in the page's theme colour: keep that the colour of the section at the top
      if (window.matchMedia("(width < 48rem)").matches) {
        const top = colorBehind({ x: document.documentElement.clientWidth / 2, y: 64 }, ctx, within);
        if (top) {
          const css = `rgb(${top[0]} ${top[1]} ${top[2]})`;
          let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
          if (!meta) {
            meta = document.createElement("meta");
            meta.name = "theme-color";
            document.head.appendChild(meta);
          }
          if (meta.content !== css) meta.content = css;
          // Safari reads the page's own background behind the status bar when there is no theme colour to go by
          document.documentElement.style.backgroundColor = css;
        }
      }
      if (flat) {
        const c = colorBehind({ x: 8, y: 96 }, ctx, within);
        const next = c ? { color: `rgb(${c[0]} ${c[1]} ${c[2]})`, dark: isDarkColor(c), red: isRedish(c) } : null;
        setBar((b) => (b?.color === next?.color && b?.dark === next?.dark && b?.red === next?.red ? b : next));
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => read());
    };
    // a jump to a section repaints the strip in the same frame, so the transition never shows the old colour
    const onJump = (e: Event) =>
      flushSync(() => {
        // a jump from the phone menu closes the sheet in the same frame the page is swapped, with no fade of its own
        setMenuOpen(false);
        read(true, (e as CustomEvent<{ section?: Element }>).detail?.section);
      });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    read();
    // cards and sections also move under the corners without any scroll (springs, transitions)
    const timer = window.setInterval(schedule, 300);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("section-jump", onJump);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("section-jump", onJump);
      window.removeEventListener("keydown", onKey);
    };
  }, [flat]);

  // any other in-page "#section" link opens through the same window as the menu's
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // leave links already handled, and new-tab clicks, alone
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      const id = link?.getAttribute("href")?.slice(1);
      if (id && goToSection(id)) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div
      data-site-menu
      className="site-menu"
      data-open={menuOpen || undefined}
      // the phone header band is painted in the colour of the section behind it
      style={bar ? ({ "--bar": bar.color } as CSSProperties) : undefined}
    >
      <div
        className="holder"
        data-open={menuOpen || undefined}
        data-flat={flat || undefined}
        data-over-hero={overHero || undefined}
        data-dark={bar?.dark || undefined}
        data-red={bar?.red || undefined}
        style={bar ? ({ "--bar": bar.color } as CSSProperties) : undefined}
      >
        <Navbar {...sections} expanded onNavigate={close} />
      </div>
      <MobileMenu {...sections} open={menuOpen} onNavigate={close} />
      {/* on phones the logotype sits opposite the menu button and stays hidden over the hero */}
      <button
        type="button"
        className="logo"
        data-over-hero={overHero || undefined}
        data-dark={(flat ? bar?.dark : dark.left) || undefined}
        onClick={() => goToSection("hero")}
        aria-label={t("RER, back to top")}
      >
        <span>RER</span>
        {tagline && (
          <small>
            {t("Design & Structure")
              .split(" ")
              .reduce<string[]>((lines, w) => (w === "&" && lines.length ? [...lines.slice(0, -1), `${lines[lines.length - 1]} &`] : [...lines, w]), [])
              .map((w) => (
                <span key={w}>{w}</span>
              ))}
          </small>
        )}
      </button>
      <button
        type="button"
        className="toggle"
        data-over-hero={overHero || undefined}
        data-dark={(flat ? bar?.dark : dark.right) || undefined}
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={t(menuOpen ? "Close menu" : "Open menu")}
        aria-expanded={menuOpen}
      >
        <b>{t(menuOpen ? "Close" : "Menu")}</b>
        <span>
          <i />
          <i />
        </span>
      </button>
    </div>
  );
}
