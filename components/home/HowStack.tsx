"use client";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion";

const rules = [
  { tone: "dark", say: "Set the rules before seeing the score", why: "On RipWatch and Stock AI Analyst, the metrics and pass marks were written down before the final evaluation, so I couldn’t move the goalposts." },
  { tone: "light", say: "Distrust a good number", why: "Three RipWatch videos scored above 0.99. I looked closer, found related beaches in the training data, and cut my own score from 0.386 to 0.165." },
  { tone: "dark", say: "Keep a person in charge", why: "Dawat’s assistant can plan an order and pay from a wallet, but only after the user confirms." },
];

/** Three full-screen sheets. Each slides over the last, which tips back as it is covered. */
export default function HowStack() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 861px)`, () => { // on phones the sheets still stack, without tipping back
      const sheets = gsap.utils.toArray<HTMLElement>(".how-sheet", root.current);
      sheets.slice(0, -1).forEach((s, i) => {
        gsap.to(s.firstElementChild, { scale: 0.86, rotation: i ? 3 : -3, yPercent: -6, ease: "none", scrollTrigger: { trigger: sheets[i + 1], start: "top bottom", end: "top top", scrub: true } });
      });
    });
  }, { scope: root });
  return (
    <section ref={root} className="how" data-nav="" aria-labelledby="how">
      {rules.map((r, i) => (
        <div key={r.say} className="how-sheet" data-tone={r.tone}>
          <div className="how-in">
            {i === 0 && <h2 id="how">How I work</h2>}
            <h3>{r.say}</h3>
            <p>{r.why}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
