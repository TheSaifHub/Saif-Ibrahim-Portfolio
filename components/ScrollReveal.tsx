"use client";
/**
 * Adapted from React Bits "ScrollReveal" (TS-CSS). Changes: it follows the progress of a pinned scene
 * instead of its own position, words can be mixed with other elements, and blur and rotation are gone.
 */
import { isValidElement, useRef, type ReactNode } from "react";
import { clamp01, gsap, LITE, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

const SPAN = 0.5;

type Props = {
  /** Strings are split into words. Anything else is placed in the line as it is. */
  parts: ReactNode[];
  /** Words that stay highlighted once lit. */
  hot?: string;
  label: string;
  id?: string;
  className?: string;
  /** Selector of the ancestor whose scroll distance drives the words. */
  scene: string;
  /** The part of the scene's scroll distance in which the words light up. */
  from: number;
  to: number;
  baseOpacity?: number;
  stagger?: number;
};

export default function ScrollReveal({ parts, hot = "", label, id, className = "", scene, from, to, baseOpacity = 0.16, stagger = 0.3 }: Props) {
  const root = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const words = [...root.current!.querySelectorAll<HTMLElement>(".scroll-reveal-word")], last = words.map(() => -1), lite = matchMedia(LITE).matches;
      const total = SPAN + (words.length - 1) * stagger;
      const paint = (p: number) => words.forEach((w, i) => {
        let t = clamp01((p * total - i * stagger) / SPAN);
        if (lite) t = Math.round(t * 6) / 6; // phones: a few steps of light, and no movement
        if (t === last[i]) return;
        last[i] = t;
        w.style.opacity = String(baseOpacity + (1 - baseOpacity) * t);
        if (!lite) w.style.transform = t < 1 ? `translateY(${(0.09 * (1 - t)).toFixed(3)}em)` : "";
      });
      paint(0);
      const el = root.current!.closest<HTMLElement>(scene)!, at = (k: number) => () => el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * k;
      ScrollTrigger.create({ start: at(from), end: at(to), invalidateOnRefresh: true, onUpdate: (s) => paint(s.progress), onRefresh: (s) => paint(s.progress) });
      return () => words.forEach((w) => { w.style.opacity = ""; w.style.transform = ""; });
    });
  }, { scope: root });

  const hotWords = new Set(hot.split(" ").filter(Boolean));
  return (
    <h2 ref={root} id={id} className={`scroll-reveal ${className}`} aria-label={label}>
      {parts.map((part, k) => isValidElement(part) ? part : (
        <span key={k} aria-hidden="true">
          {String(part).split(/(\s+)/).map((w, i) => (w.trim() ? <span key={i} className={hotWords.has(w) ? "scroll-reveal-word hot" : "scroll-reveal-word"}>{w}</span> : w))}
        </span>
      ))}
    </h2>
  );
}
