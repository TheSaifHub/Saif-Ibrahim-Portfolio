"use client";
import { useEffect, useRef, useState } from "react";
import { clamp01, ease, gsap, lerp, LITE, MOTION, part, scrollToY, ScrollTrigger, useGSAP } from "@/lib/motion";
import Go from "../Go";
import ScrollReveal from "../ScrollReveal";
import HeroDots from "./HeroDots";

const scenes = [
  { name: "Dawat", text: "The dots are a thali for Dawat, the app that takes your food order by chat." },
  { name: "RipWatch", text: "The dots are a rip current for RipWatch. The calm gap in the waves is the danger." },
  { name: "Stock AI Analyst", text: "The dots are 6,631 real SENSEX trading days for Stock AI Analyst, one dot per day." },
];

/** The hero, which shrinks into the gap in the statement while the statement lights up. */
export default function HeroStage() {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), hero = useRef<HTMLElement>(null), slot = useRef<HTMLSpanElement>(null);
  const [now, setNow] = useState(0);
  const [auto, setAuto] = useState(false);
  const dots = useRef({ rest: (_: boolean) => {} }), away = useRef(false); // away: the hero is small, so its moving parts rest

  useEffect(() => { if (matchMedia(MOTION).matches) setAuto(true); }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => { if (!away.current) setNow((now + 1) % scenes.length); }, 7000);
    return () => clearInterval(t);
  }, [auto, now]);

  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const el = hero.current!, st = stage.current!, me = el.querySelector<HTMLElement>(".me")!, tr = track.current!;
      let g = { W: 0, H: 0, x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0, cw: 0 };
      const measure = () => {
        const a = st.getBoundingClientRect(), b = slot.current!.getBoundingClientRect();
        const W = st.clientWidth, H = st.clientHeight;
        let top = 0, left = 0;
        for (let n: HTMLElement | null = me; n && n !== el; n = n.offsetParent as HTMLElement | null) { top += n.offsetTop; left += n.offsetLeft; }
        const ch = me.offsetHeight * (b.width < 160 ? 0.375 : 0.41); // hair to collar
        g = { W, H, x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height, cx: left + me.offsetWidth * 0.552, cy: top + me.offsetHeight * 0.21, cw: Math.min(W, (ch * b.width) / b.height) };
      };
      const setAway = (v: boolean) => { away.current = v; dots.current.rest(v); };
      let tone = "";
      const lite = matchMedia(LITE); // on phones the dots rest as soon as the hero starts to shrink
      const paint = (p: number) => {
        const e = ease(part(p, 0.02, 0.44));
        const T = { x: g.x * e, y: g.y * e, w: lerp(g.W, g.w, e), h: lerp(g.H, g.h, e) }; // where the frame is on screen
        const w = lerp(g.W, g.cw, e), h = (w * T.h) / T.w; // the part of the hero it shows
        const cx = Math.min(Math.max(lerp(g.W / 2, g.cx, e), w / 2), g.W - w / 2), cy = Math.min(Math.max(lerp(g.H / 2, g.cy, e), h / 2), g.H - h / 2);
        const s = T.w / w, l = cx - w / 2, t = cy - h / 2;
        if (e === 0) { el.style.transform = ""; el.style.clipPath = ""; }
        else {
          el.style.transform = `translate3d(${T.x - l * s}px,${T.y - t * s}px,0) scale(${s})`;
          el.style.clipPath = `inset(${t}px ${g.W - l - w}px ${g.H - t - h}px ${l}px round ${(Math.min(44, T.h * 0.24) * clamp01(e * 6)) / s}px)`;
        }
        const t2 = T.y > 38 ? "dark" : "light";
        if (t2 !== tone) { tone = t2; tr.dataset.tone = t2; el.style.pointerEvents = t2 === "dark" ? "none" : ""; }
        const rest = lite.matches ? e > 0 : e === 1;
        if (away.current !== rest) setAway(rest);
      };
      measure();
      const trig = ScrollTrigger.create({
        trigger: tr, start: "top top", end: "bottom bottom",
        onRefresh: (s) => { measure(); paint(s.progress); }, onUpdate: (s) => paint(s.progress),
      });

      // Letters, dots and portrait each move by a different amount with the mouse.
      const layers = [[".dots", -14, -9], [".letters", -4, -2], [".me-shift", 6, 4]] as const;
      const movers = layers.map(([q, x, y]) => ({ x, y, tx: gsap.quickTo(el.querySelector(q), "x", { duration: 0.9, ease: "power3" }), ty: gsap.quickTo(el.querySelector(q), "y", { duration: 0.9, ease: "power3" }) }));
      const move = contextSafe!((e: PointerEvent) => {
        if (e.pointerType !== "mouse" || trig.progress > 0.02) return;
        const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
        const k = Math.min(1, innerWidth / 1440); // smaller windows, smaller shifts
        movers.forEach((m) => { m.tx(m.x * x * k); m.ty(m.y * y * k); });
      });
      // Tabbing back into the shrunken hero brings it back to full size.
      const focus = () => { if (trig.progress > 0.02) scrollToY(trig.start, true); };
      st.addEventListener("pointermove", move); el.addEventListener("focusin", focus);
      return () => { st.removeEventListener("pointermove", move); el.removeEventListener("focusin", focus); el.style.cssText = ""; setAway(false); };
    });
  }, { scope: track });

  return (
    <div ref={track} className="hero-track" data-nav="" data-tone="light">
      <div ref={stage} className="hero-stage">
        <section ref={hero} className="hero" aria-labelledby="h1">
          <HeroDots scene={now} control={dots} />
          <h1 id="h1" className="letters" aria-label="Saif Ibrahim"><span aria-hidden="true">Saif</span><span aria-hidden="true">Ibrahim</span></h1>
          <div className="me-shift">
            <img className="me" src="/img/saif-portrait-960.webp" srcSet="/img/saif-portrait-640.webp 640w, /img/saif-portrait-960.webp 960w, /img/saif-portrait-1280.webp 1280w, /img/saif-portrait-1824.webp 1824w"
              sizes="(max-width: 599px) 80vw, 42.5vw" width={1824} height={2338} alt="Saif Ibrahim smiling, in a dark three-piece suit, white shirt and black tie" fetchPriority="high" />
          </div>
          <div className="hero-copy">
            <p className="role">AI/ML engineer in Hyderabad</p>
            <p className="line">I take products from model to working app<span className="more">: Python and FastAPI behind, React Native and Next.js in front</span>.</p>
            <p className="actions"><Go className="btn" href="/#work">See my work</Go><Go className="btn quiet" href="/#contact">Contact me</Go></p>
            <div className="dots-pick">
              <div role="group" aria-label="Choose what the dots show">
                {scenes.map((s, i) => <button key={s.name} type="button" aria-pressed={i === now} onClick={() => { setAuto(false); setNow(i); }}>{s.name}</button>)}
                <button type="button" className="hold" aria-label={auto ? "Stop changing the dots" : "Change the dots automatically"} onClick={() => setAuto(!auto)}>
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{auto ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1.5 14 8 3 14.5z" />}</svg>
                </button>
              </div>
              <p>{scenes[now].text}</p>
            </div>
          </div>
        </section>
        <section className="statement" aria-labelledby="say">
          <ScrollReveal id="say" scene=".hero-track" from={0.42} to={0.9} label="I build AI systems, then try to prove them wrong." hot="prove them wrong."
            parts={["I build AI systems, ", <span key="slot" ref={slot} className="slot" aria-hidden="true" />, " then try to prove them wrong."]} />
        </section>
      </div>
    </div>
  );
}
