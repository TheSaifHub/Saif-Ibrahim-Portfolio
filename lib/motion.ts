import type Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Phones resize the window when the address bar hides. Sizes use svh, so nothing needs measuring again.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, useGSAP };

/** Scroll scenes need this. Very short windows, such as a phone on its side, get the plain layout. The layout's inline script repeats it. */
export const MOTION = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
export const WIDE = "(min-width: 861px) and (min-aspect-ratio: 11/10)";
/** Phones and small upright tablets get lighter effects. globals.css uses the same width. */
export const LITE = "(max-width: 860px)";

/** The running Lenis instance, or null when smooth scrolling is off. */
export const smooth: { lenis: Lenis | null } = { lenis: null };

export function scrollToY(y: number, immediate = false) {
  if (smooth.lenis) smooth.lenis.scrollTo(y, { immediate, duration: 1.2, force: true });
  else window.scrollTo({ top: y, behavior: !immediate && matchMedia(MOTION).matches ? "smooth" : "instant" });
}

/** Scrolls to a section and moves keyboard focus there, as a normal anchor link would. */
export function goToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  scrollToY(el.getBoundingClientRect().top + window.scrollY);
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far t has moved through the window a..b, from 0 to 1. */
export const part = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * While a pinned scene has not shown its words yet, they must not take clicks. Reaching them, or the film,
 * with the keyboard jumps to the point where the scene is finished.
 */
export function guardWords(root: HTMLElement, words: HTMLElement[], tl: gsap.core.Timeline, shown: number) {
  const mark = () => words.forEach((w) => w.classList.toggle("asleep", tl.progress() < shown));
  const focus = (e: FocusEvent) => {
    const st = tl.scrollTrigger!;
    if ((e.target as HTMLElement).matches("a:focus-visible,button:focus-visible,video:focus-visible") && st.progress < 0.9) scrollToY(st.start + (st.end - st.start) * 0.96, true);
  };
  tl.eventCallback("onUpdate", mark); mark();
  root.addEventListener("focusin", focus);
  return () => { root.removeEventListener("focusin", focus); words.forEach((w) => w.classList.remove("asleep")); };
}

/**
 * Phones: runs `fn` once scrolling has paused for a moment, or after `max` ms, so starting something heavy never
 * interrupts a swipe. Wider screens run it at once. Returns a function that cancels it.
 */
export function whenCalm(fn: () => void, max = Infinity) {
  if (!matchMedia(LITE).matches) { fn(); return () => {}; }
  let timer = 0; const from = performance.now();
  const cancel = () => { clearTimeout(timer); removeEventListener("scroll", arm); };
  const arm = () => { clearTimeout(timer); timer = window.setTimeout(() => { cancel(); fn(); }, Math.max(0, Math.min(150, max - (performance.now() - from)))); };
  addEventListener("scroll", arm, { passive: true }); arm();
  return cancel;
}
