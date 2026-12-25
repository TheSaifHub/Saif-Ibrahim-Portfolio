"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, LITE, MOTION, part, scrollToY, ScrollTrigger, whenCalm, WIDE } from "@/lib/motion";
import { takeTurns } from "@/lib/turns";

type View = "line" | "model";
const captions: Record<View, string> = {
  line: "Every SENSEX close from 2000 to 2026, one dot per trading day. Looking back, the climb seems obvious.",
  model: "The same days by the two things my model knows: today’s move, left to right, and recent volatility, bottom to top. Orange days were followed by a rise, burgundy days were not. They never separate.",
};

/**
 * The SENSEX by date, and the same days as the model sees them. Hover a dot to read its day.
 * With `scene`, the scroll through that ancestor moves the dots and the buttons scroll to either end.
 */
export default function MarketDots({ scene }: { scene?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), tip = useRef<HTMLDivElement>(null);
  const go = useRef<(v: View) => void>(() => {});
  const [view, setView] = useState<View>("line");

  useEffect(() => {
    const cv = canvas.current!, ctx = cv.getContext("2d"), tp = tip.current!;
    if (!ctx) return;
    let gone = false, stop = () => {}, cancel = () => {};

    const start = async () => {
      const { default: sensex } = await import("@/lib/sensex.json");
      if (gone) return;
      const c = sensex.closes, n = c.length, t0 = Date.parse(sensex.start), hi = Math.max(...c);
      const day = new Float64Array(n), ret = new Float64Array(n), vol = new Float64Array(n);
      for (let i = 1; i < n; i++) { day[i] = day[i - 1] + sensex.gaps[i]; ret[i] = c[i] / c[i - 1] - 1; }
      for (let i = 20; i < n; i++) { // sample volatility of the last 20 daily returns
        let m = 0, s = 0;
        for (let k = i - 19; k <= i; k++) m += ret[k] / 20;
        for (let k = i - 19; k <= i; k++) s += (ret[k] - m) ** 2;
        vol[i] = Math.sqrt(s / 19);
      }
      for (let i = 0; i < 20; i++) vol[i] = vol[20];

      const lite = matchMedia(LITE), rises = (i: number) => i < n - 1 && c[i + 1] > c[i];
      const order = Uint16Array.from([...c.keys()].sort((a, b) => Number(rises(a)) - Number(rises(b)))), falls = order.findIndex(rises); // burgundy first, orange on top
      let active = false, stale = false;
      let W = 0, H = 0, dpr = 1, raf = 0, k = 0, img: ImageData | null = null, px: Uint32Array | null = null; // k: 0 is the price line, 1 is the model's view
      const line = new Float32Array(n * 2), cloud = new Float32Array(n * 2), now = new Float32Array(n * 2);
      const layout = () => {
        W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, lite.matches ? 1 : W < 700 ? 1.5 : 2); cv.width = W * dpr; cv.height = H * dpr;
        img = W && H && W < 700 ? ctx.createImageData(cv.width, cv.height) : null; px = img && new Uint32Array(img.data.buffer);
        const pad = Math.max(16, W * 0.034), foot = 34;
        for (let i = 0; i < n; i++) {
          line[2 * i] = pad + (day[i] / day[n - 1]) * (W - 2 * pad); line[2 * i + 1] = H - foot - (c[i] / hi) * (H - foot - 14);
          const r = Math.sign(ret[i]) * Math.sqrt(Math.min(Math.abs(ret[i]), 0.1) / 0.1);
          cloud[2 * i] = W / 2 + r * (W / 2 - pad);
          cloud[2 * i + 1] = H - foot - ((Math.log(vol[i]) - Math.log(0.0028)) / (Math.log(0.05) - Math.log(0.0028))) * (H - foot - 14);
        }
      };
      const draw = () => {
        const s = W < 460 ? 1.7 : W < 1200 ? 2.2 : 2.8;
        for (let i = 0; i < n; i++) { // the oldest days leave the line first
          const q = Math.max(0, Math.min(1, k * 1.5 - (i / n) * 0.5)), e = q * q * (3 - 2 * q);
          now[2 * i] = line[2 * i] + (cloud[2 * i] - line[2 * i]) * e; now[2 * i + 1] = line[2 * i + 1] + (cloud[2 * i + 1] - line[2 * i + 1]) * e;
        }
        if (img && px) { // phones: writing pixels costs far less than filling 6,631 squares
          const w = img.width, h = img.height, d = Math.round(s * dpr);
          px.fill(0);
          if (d === 2) { // the usual size, unrolled
            for (let j = 0; j < n; j++) {
              const i = order[j] * 2, x = (now[i] * dpr) | 0, y = (now[i + 1] * dpr) | 0;
              if (x < 1 || y < 1 || x >= w || y >= h) continue;
              const at = y * w + x; px[at] = px[at - 1] = px[at - w] = px[at - w - 1] = j < falls ? 0xff240d36 : 0xff1e51f4;
            }
            ctx.putImageData(img, 0, 0);
            return;
          }
          for (let j = 0; j < n; j++) {
            const i = order[j], ink = j < falls ? 0xff240d36 : 0xff1e51f4; // bytes run backwards: ABGR
            const x = Math.round(now[2 * i] * dpr - d / 2), y = Math.round(now[2 * i + 1] * dpr - d / 2);
            if (x < 0 || y < 0 || x + d > w || y + d > h) continue;
            for (let b = 0, at = y * w + x; b < d; b++, at += w) for (let q = 0; q < d; q++) px[at + q] = ink;
          }
          ctx.putImageData(img, 0, 0);
          return;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        for (const up of [false, true]) {
          ctx.fillStyle = up ? "#F4511E" : "#360D24"; ctx.beginPath();
          for (let i = 0; i < n; i++) if ((i < n - 1 && c[i + 1] > c[i]) === up) ctx.rect(now[2 * i] - s / 2, now[2 * i + 1] - s / 2, s, s);
          ctx.fill();
        }
      };
      const queue = () => { if (!active) { stale = true; return; } raf ||= requestAnimationFrame(() => { raf = 0; draw(); }); };
      const set = (to: number) => { if (to !== k) { k = to; tp.hidden = true; queue(); } };

      const turn = takeTurns(cv, (on) => { active = on; if (on && stale) { stale = false; queue(); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; stale = true; } });

      const mm = gsap.matchMedia(), state = { k: 0 };
      let shown: View = "line";
      mm.add({ motion: MOTION, wide: WIDE, still: `not all and ${MOTION}` }, (x) => {
        if (scene && x.conditions!.motion) {
          const at = (p: number) => { const to = part(p, 0.16, 0.8); const v = to > 0.5 ? "model" : "line"; set(to); if (v !== shown) { shown = v; setView(v); } };
          const run = cv.closest<HTMLElement>(scene)!, trigger = run.offsetHeight ? run : run.parentElement; // on wide screens the whole section is the track
          const st = ScrollTrigger.create({ trigger, start: "top top", end: "bottom bottom", onUpdate: (s) => at(s.progress), onRefresh: (s) => at(s.progress) });
          go.current = (v) => scrollToY(st.start + (st.end - st.start) * (v === "line" ? 0.08 : 0.92));
        } else {
          const fast = !x.conditions!.motion;
          go.current = (v) => { turn.ask(); setView(v); gsap.to(state, { k: v === "line" ? 0 : 1, duration: fast ? 0 : 1.6, ease: "none", overwrite: true, onUpdate: () => set(state.k) }); };
        }
      });

      const hover = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        let best = 144, at = -1;
        for (let i = 0; i < n; i++) { const d = (now[2 * i] - e.offsetX) ** 2 + (now[2 * i + 1] - e.offsetY) ** 2; if (d < best) { best = d; at = i; } }
        tp.hidden = at < 0; if (at < 0) return;
        const d = new Date(t0 + day[at] * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }), r = ret[at] * 100;
        tp.textContent = `${d}: ${c[at].toLocaleString("en-IN")} (${r < 0 ? "−" : "+"}${Math.abs(r).toFixed(1)}%)`;
        tp.style.left = Math.max(0, Math.min(e.offsetX + 12, W - 225)) + "px"; tp.style.top = Math.max(0, e.offsetY - 38) + "px";
      };
      const leave = () => { tp.hidden = true; };
      cv.addEventListener("pointermove", hover); cv.addEventListener("pointerleave", leave);
      const size = new ResizeObserver(() => { layout(); draw(); }); size.observe(cv);
      stop = () => { turn.leave(); cancelAnimationFrame(raf); mm.revert(); size.disconnect(); cv.removeEventListener("pointermove", hover); cv.removeEventListener("pointerleave", leave); };
    };
    // The prices load when the chart is about a screen away.
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); cancel = whenCalm(() => start().catch(() => {}), 700); } }, { rootMargin: "100% 0px" });
    near.observe(cv);
    return () => { gone = true; cancel(); near.disconnect(); stop(); };
  }, [scene]);

  return (
    <figure className="market" data-view={view}>
      <div className="market-plot">
        <canvas ref={canvas} role="img" aria-label="6,631 SENSEX trading days as dots" />
        <noscript><img src="/img/sensex-line.svg" alt="" /></noscript>
        <div className="axes" aria-hidden="true"><span className="a-line l">2000</span><span className="a-line r">2026</span><span className="a-model l">Fell today</span><span className="a-model r">Rose today</span><span className="a-model t">More volatile</span></div>
        <div ref={tip} className="tip" hidden />
      </div>
      <div className="market-foot">
        <div className="switch" role="group" aria-label="Arrange the trading days">
          <button type="button" aria-pressed={view === "line"} onClick={() => go.current("line")}>Sorted by date</button>
          <button type="button" aria-pressed={view === "model"} onClick={() => go.current("model")}>As my model sees it</button>
        </div>
        <figcaption aria-live="polite">{captions[view]}</figcaption>
        <ul className="legend"><li className="up">Followed by a rise</li><li>Not followed by a rise</li></ul>
      </div>
    </figure>
  );
}
