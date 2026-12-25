"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, MOTION, ScrollTrigger, smooth } from "@/lib/motion";

/** Lenis on wheel and keyboard scrolling, driven by GSAP's clock. Touch screens scroll natively, so Lenis is never started there. */
export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement, ok = matchMedia(MOTION), touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
    (window as unknown as { __live?: boolean }).__live = true; // tells the inline script in the layout that the page came alive
    const raf = (t: number) => smooth.lenis?.raf(t * 1000);
    const set = () => {
      if (ok.matches) {
        root.dataset.motion = "on";
        if (!smooth.lenis && !touch) { smooth.lenis = new Lenis({ lerp: 0.12 }); smooth.lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(raf); }
      } else {
        delete root.dataset.motion;
        gsap.ticker.remove(raf); smooth.lenis?.destroy(); smooth.lenis = null;
      }
    };
    set();
    gsap.ticker.lagSmoothing(0);
    ok.addEventListener("change", set);
    // Anything that changes the page height moves every scroll scene, so measure again once scrolling stops.
    let timer = 0;
    const grown = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(true), 200); });
    grown.observe(document.body);
    return () => { clearTimeout(timer); grown.disconnect(); ok.removeEventListener("change", set); gsap.ticker.remove(raf); smooth.lenis?.destroy(); smooth.lenis = null; };
  }, []);
  return null;
}
