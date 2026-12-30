"use client";

import { useT } from "@/components/Locale";
import { type PointerEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { HeroDots } from "@/components/HeroDots";
import { HeroLetters } from "@/components/HeroLetters";
import { HeroPhoneBackdrop } from "@/components/HeroPhoneBackdrop";
import { HeroPhoneMockup } from "@/components/HeroPhoneMockup";
import { HERO_SERVICES } from "@/lib/hero-copy";
import { goToSection } from "@/lib/window-to";

import "./hero-button.css";

const DOTS_CYCLE = ["r"] as const;

/** The hero illustration: the line-art portrait behind the phone (default), or ?hero=dots for the dotted R */
function useDotsHero(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("hero") === "dots",
    () => false,
  );
}

/** Premium ease — slow start, soft settle (UMANO-style) */
const HERO_EASE = [0.22, 1, 0.36, 1] as const;

function useIsLgUp() {
  const [isLg, setIsLg] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsLg(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isLg;
}

/** `letters` shows only the dotted R and E pushing each other across the screen. `dots` swaps the line-art portrait for the animated dotted R (also reachable with ?hero=dots) */
/** The hover colour pours out of the point where the pointer came in, and drains towards where it left. */
function pourFrom(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--x", `${((e.clientX - box.left) / box.width) * 100}%`);
  el.style.setProperty("--y", `${((e.clientY - box.top) / box.height) * 100}%`);
}

export function Hero({ dots = false, letters = false }: { dots?: boolean; letters?: boolean } = {}) {
  const t = useT();
  const heroRef = useRef<HTMLElement>(null);
  // Safari colours the phone's status bar from the sticky red hero even after it has scrolled away, so it is hidden once out of view
  const heroInView = useInView(heroRef, { amount: 0 });
  const reduceMotion = useReducedMotion();
  const urlDots = useDotsHero();
  const dotsHero = !letters && (urlDots || dots);
  const isLg = useIsLgUp();
  const graphicRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  // On phones the bottom of the phone sits below the screen; this is how far (px) the content has to rise to show ~90% of it
  const phoneLift = useMotionValue(0);

  useEffect(() => {
    if (isLg) {
      phoneLift.set(0);
      return;
    }
    let width = window.innerWidth;
    // The smallest screen height seen (address bar showing): the address bar hiding while scrolling must not change the numbers mid-scroll
    let screen = window.innerHeight;
    const measure = () => {
      const graphic = graphicRef.current;
      const phone = phoneRef.current;
      if (!graphic || !phone) return;
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        screen = window.innerHeight;
      } else {
        screen = Math.min(screen, window.innerHeight);
      }
      // offset* ignores transforms, so the entrance animation and the tilt don't skew the numbers
      const top = graphic.offsetTop + phone.offsetTop;
      const height = phone.offsetHeight;
      const next = Math.max(0, Math.round(height * 0.9 - (screen - top)));
      // ignore small layout shifts (chat bubbles wrapping) so the content never twitches while scrolling
      if (Math.abs(next - phoneLift.get()) > 24 || next === 0) phoneLift.set(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (graphicRef.current) ro.observe(graphicRef.current);
    if (phoneRef.current) ro.observe(phoneRef.current);
    window.addEventListener("resize", measure);
    const late = window.setTimeout(measure, 1500);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(late);
    };
  }, [isLg, phoneLift]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  // One shared, well-damped spring (no overshoot) turns the stepped wheel/touch scroll into a continuous glide
  const glide = { stiffness: 110, damping: 28, mass: 0.6, restDelta: 0.0004 };
  const smoothProgress = useSpring(scrollYProgress, glide);

  // 0 → 1 while the hero is still pinned, so the illustration is on screen as it undoes itself.
  const heroExit = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);

  // Phone stays largely pinned (UMANO-style) — the screen content scrolls instead.
  // Parallax as the hero leaves: the page scrolls away at full speed while the phone lags behind it (moves down against the scroll)
  const { scrollYProgress: leaveProgress } = useScroll({
    target: heroRef,
    offset: ["end end", "end start"],
  });
  const smoothLeave = useSpring(leaveProgress, glide);
  const phoneLagDesktop = useTransform(smoothLeave, [0, 1], [0, reduceMotion ? 0 : 38]);
  const phoneLagMobile = useTransform(smoothLeave, [0, 1], [0, reduceMotion ? 0 : 55]);

  const phoneDriftDesktop = useTransform(smoothProgress, [0, 1], [0, reduceMotion ? 0 : 4]);
  const phoneYDesktop = useTransform([phoneDriftDesktop, phoneLagDesktop], ([a, b]: number[]) => `${a + b}%`);

  // While the hero is pinned on a phone: the content rises with the scroll until the phone shows ~90%, then holds
  // Eased (slow start, slow finish) on top of the smoothed scroll progress
  const contentYRaw = useTransform([smoothProgress, phoneLift], ([p, lift]: number[]) => {
    const t = Math.min(1, Math.max(0, p / 0.45));
    return -(t * t * (3 - 2 * t)) * lift;
  });
  const contentY = contentYRaw;

  // no extra downward drift on a phone: the rise stops exactly where ~90% of the phone shows
  const phoneDriftMobile = useTransform(smoothProgress, [0, 1], [0, 0]);
  const phoneYMobile = useTransform([phoneDriftMobile, phoneLagMobile], ([a, b]: number[]) => `${a + b}%`);

  // Backward tilt straightens to flat as the section scrolls.
  const phoneTilt = useTransform(
    scrollYProgress,
    [0, 0.85],
    reduceMotion ? [0, 0] : [16, 5]
  );

  return (
    <section
      ref={heroRef}
      id="hero"
      // the line portrait is undone while the hero is held still; the dotted R swirls away as the page moves
      className={`relative ${dotsHero ? "min-h-[125vh] sm:min-h-[120vh] lg:min-h-[115vh]" : "min-h-[270vh] lg:min-h-[200vh]"}`}
    >
      {/* Sticky viewport — bottom clips phone until scroll reveals it */}
      <div className="sticky top-0 h-[100lvh] min-h-[100lvh] overflow-hidden" style={{ visibility: heroInView ? "visible" : "hidden" }}>
        <motion.div
          className="absolute inset-0"
          animate={{ backgroundColor: ["#f45151", "#ff2e2e", "#e5202e", "#f45151"] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        />

        {dotsHero && <HeroDots cycle={DOTS_CYCLE} />}
        {letters && <HeroLetters />}

        <motion.div style={isLg ? undefined : { y: contentY, willChange: "transform" }} className="absolute inset-0 z-10 mx-auto flex h-full w-full max-w-7xl flex-col px-6 max-lg:pt-8 max-lg:justify-between max-lg:pb-6 md:px-12 md:pt-3.5 lg:justify-center lg:px-20 lg:pt-0 lg:pb-0 xl:px-24">
          <div className="flex w-full flex-col max-lg:h-full max-lg:justify-between max-lg:gap-6 lg:flex-row lg:items-center lg:gap-14 xl:gap-20">
            <div className="flex w-full shrink-0 flex-col lg:max-w-xl lg:flex-1 lg:translate-y-24">
              <h1 className="font-bold tracking-tighter text-white">
                <span className="block overflow-hidden pb-[0.06em] text-7xl leading-[0.9] sm:text-8xl lg:text-8xl">
                  <motion.span
                    className="block"
                    initial={reduceMotion ? false : { y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1, delay: 0.1, ease: HERO_EASE }}
                  >
                    <bdi dir="ltr">RER.</bdi>
                  </motion.span>
                </span>
                <span className="mt-2 block text-[2.75rem] leading-[0.95] text-white/50 sm:text-6xl lg:mt-3 lg:text-6xl xl:text-7xl">
                  {["Think fluid", "build solid."].map((line, i) => (
                    <span key={line} className="block overflow-hidden pb-[0.08em]">
                      <motion.span
                        className="block"
                        initial={reduceMotion ? false : { y: "110%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.15, ease: HERO_EASE }}
                      >
                        {t(line)}
                      </motion.span>
                    </span>
                  ))}
                </span>
              </h1>

              <div className="mt-5 flex flex-col items-start gap-9">
                <ul className="flex flex-wrap gap-x-3 font-[family-name:var(--font-heading)] text-[min(1.5rem,calc((100vw-4.5rem)/14.5))] font-normal leading-[1.05] tracking-normal text-white/70 md:text-2xl rtl:font-[family-name:var(--font-condensed)] rtl:font-bold rtl:tracking-[-0.04em] rtl:text-2xl! rtl:md:text-2xl!">
                  {HERO_SERVICES.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.8 + i * 0.2, ease: HERO_EASE }}
                    >
                      {t(item)}
                    </motion.li>
                  ))}
                </ul>

                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.5, ease: HERO_EASE }}
                >
                <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => goToSection("contact")}
                  onPointerEnter={pourFrom}
                  onPointerLeave={pourFrom}
                  className="hero-btn inline-flex w-auto items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-black"
                >
                  <span>{t("Let's talk")}</span>
                  <span className="hero-btn__arrow rtl:-scale-x-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => goToSection("work")}
                  onPointerEnter={pourFrom}
                  onPointerLeave={pourFrom}
                  className="hero-btn inline-flex w-auto items-center gap-3 rounded-full border border-white/30 bg-white/10 backdrop-blur-[1px] px-6 py-3.5 text-sm font-medium text-white"
                >
                  <span>{t("View Work")}</span>
                  <span className="hero-btn__arrow rtl:-scale-x-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
                </div>
                </motion.div>
              </div>
            </div>

            {/* Graphic backdrop + phone — animate independently */}
            <div ref={graphicRef} className="relative mx-auto h-[min(460px,64vh)] w-[min(340px,90vw)] shrink-0 max-lg:mt-auto max-lg:mb-12 max-lg:h-[min(400px,54vh)] max-lg:w-[min(320px,88vw)] lg:ms-auto lg:mt-0">
              {!dotsHero && !letters && (
                <motion.div
                  className="absolute inset-0 z-0"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 40 }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "tween", duration: 1.3, delay: 0.1, ease: HERO_EASE }}
                >
                  <HeroPhoneBackdrop exit={heroExit} />
                </motion.div>
              )}

              {/* Phone — enters after the illustration */}
              <motion.div
                ref={phoneRef}
                className="relative z-10 ms-auto me-2 mt-0 w-[min(300px,84vw)] lg:-me-14 lg:mt-12"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: isLg ? 220 : 360 }
                }
                animate={
                  reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                transition={{
                  type: "tween",
                  duration: isLg ? 1.35 : 1.25,
                  delay: isLg ? 0.7 : 0.6,
                  ease: HERO_EASE,
                }}
              >
                <motion.div
                  className="[perspective:1400px]"
                  style={{ y: isLg ? phoneYDesktop : phoneYMobile }}
                >
                  <motion.div
                    className="[transform-style:preserve-3d]"
                    style={{ rotateX: phoneTilt }}
                  >
                    <HeroPhoneMockup />
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        <div
          className="absolute bottom-0 left-0 right-0 z-10 h-px bg-white/20"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
