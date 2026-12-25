"use client";
/** Adapted from React Bits "Magnet" (TS-CSS): one spring, mouse only, and it listens only while on screen. */
import { useEffect, useRef, type ReactNode } from "react";
import { MOTION } from "@/lib/motion";

export default function Magnet({ children, reach = 90, pull = 0.14 }: { children: ReactNode; reach?: number; pull?: number }) {
  const outer = useRef<HTMLSpanElement>(null), inner = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = outer.current!, el = inner.current!, s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let raf = 0, last = 0;
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 1 / 30); last = t;
      for (let i = 0; i < 4; i++) {
        s.vx += (190 * (s.tx - s.x) - 15 * s.vx) * (dt / 4); s.vy += (190 * (s.ty - s.y) - 15 * s.vy) * (dt / 4);
        s.x += s.vx * (dt / 4); s.y += s.vy * (dt / 4);
      }
      const done = Math.hypot(s.tx - s.x, s.ty - s.y) + Math.hypot(s.vx, s.vy) < 0.1;
      if (done) { s.x = s.tx; s.y = s.ty; }
      el.style.transform = s.x || s.y ? `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0)` : "";
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const to = (x: number, y: number) => { s.tx = x; s.ty = y; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !matchMedia(MOTION).matches) return;
      const b = box.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2;
      const out = Math.hypot(Math.max(0, Math.abs(dx) - b.width / 2), Math.max(0, Math.abs(dy) - b.height / 2));
      if (out > reach) { if (s.tx || s.ty) to(0, 0); } else { const k = pull * (1 - out / reach); to(Math.max(-12, Math.min(12, dx * k)), Math.max(-12, Math.min(12, dy * k))); }
    };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) addEventListener("pointermove", move, { passive: true }); else { removeEventListener("pointermove", move); to(0, 0); } });
    seen.observe(box);
    return () => { seen.disconnect(); removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [reach, pull]);
  return <span ref={outer} className="magnet"><span ref={inner}>{children}</span></span>;
}
