"use client";
import { useEffect, useRef } from "react";

const L = 1200; // one repeat; the strip holds two and slides by exactly one
const wave = (seed: number, amp: number, mid: number) => (x: number) =>
  mid + amp * (Math.sin((x / L) * Math.PI * 4 + seed) * 0.6 + Math.sin((x / L) * Math.PI * 10 + seed * 2.3) * 0.28 + Math.sin((x / L) * Math.PI * 18 + seed * 5) * 0.12);
const line = (f: (x: number) => number, back = false) => {
  const pts = Array.from({ length: 97 }, (_, i) => (back ? 96 - i : i) * ((2 * L) / 96));
  return pts.map((x) => `${x.toFixed(0)} ${f(x).toFixed(1)}`).join("L");
};
const rows = [0.4, 2.1, 3.9, 5.2, 0.9, 2.8, 4.6].map((seed) => {
  const top = wave(seed, 26, 40), low = wave(seed + 1.1, 20, 82);
  return { crest: `M${line(top)}`, body: `M${line(top)}L${line(low, true)}Z` };
});

/** Slow swells, drawn once and moved only with transforms. They rest while off screen. */
export default function Water() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, seen = new IntersectionObserver(([e]) => { el.dataset.run = String(e.isIntersecting); });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={root} className="water" aria-hidden="true">
      {rows.map((r, i) => (
        <svg key={i} viewBox={`0 0 ${2 * L} 120`} preserveAspectRatio="none" style={{ animationDuration: `${[70, 52, 84, 60, 96, 66, 78][i]}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
          <path className="water-body" d={r.body} /><path className="water-crest" d={r.crest} />
        </svg>
      ))}
    </div>
  );
}
