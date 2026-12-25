"use client";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion";

export type Job = { role: string; where: string; when?: string; text: string };

/** The line swings to each entry in turn. A clip reveals it with the scroll, and each stop lands as the line reaches it. */
export default function Timeline({ jobs }: { jobs: Job[] }) {
  const root = useRef<HTMLDivElement>(null), n = jobs.length;
  const swing = jobs.map((_, i) => ({ x: i % 2 ? 62 : 38, y: (i + 0.5) * 100 }));
  const path = `M38 0 ${swing.map((p, i) => { const q = i ? swing[i - 1] : { x: 38, y: 0 }, h = (p.y - q.y) / 2; return `C${q.x} ${q.y + h} ${p.x} ${p.y - h} ${p.x} ${p.y}`; }).join(" ")} V${n * 100}`;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const el = root.current!, q = gsap.utils.selector(el);
      const track = () => ({ trigger: el, start: "top 62%", end: "bottom 62%", scrub: true });
      gsap.fromTo(q(".time-line b"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: track() }); // phones: a straight bar
      gsap.fromTo(q(".time-line svg"), { clipPath: "inset(0% -40% 100% -40%)" }, { clipPath: "inset(0% -40% 0% -40%)", ease: "none", scrollTrigger: track() });
      q("li").forEach((li: HTMLElement) => {
        const stop = li.querySelector(".time-stop");
        gsap.from(stop, { scale: 0, duration: 0.5, ease: "back.out(2.2)", scrollTrigger: { trigger: stop, start: "center 62%", toggleActions: "play none none reverse" } });
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="time">
      <div className="time-line" aria-hidden="true"><svg viewBox={`0 0 100 ${n * 100}`} preserveAspectRatio="none"><path d={path} vectorEffect="non-scaling-stroke" /></svg><b /></div>
      <ol>
        {jobs.map((j) => (
          <li key={j.role}>
            <span className="time-stop" aria-hidden="true" />
            <div className="time-main"><h3>{j.role}</h3><p>{j.text}</p></div>
            <div className="time-side"><p>{j.where}</p>{j.when && <p>{j.when}</p>}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
