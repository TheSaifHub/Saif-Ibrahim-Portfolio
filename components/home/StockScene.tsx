"use client";
import { Fragment, useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion";
import Go from "../Go";
import MarketDots from "../MarketDots";
import Title from "../Title";

/** Lavender. The dots fill the width of the screen, and the scroll takes them from the price line to the cloud. */
export default function StockScene() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 861px)`, () => { // phones: the name and the line are simply there
      const el = root.current!, q = gsap.utils.selector(el), enter = { trigger: el, start: "top 70%", end: "top top", scrub: true };
      gsap.from(q(".stock-name i"), { yPercent: 135, stagger: 0.25, ease: "none", scrollTrigger: enter });
      // The years arrive from left to right.
      gsap.fromTo(q(".market canvas"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { ...enter, start: "top 55%" } });
    });
  }, { scope: root });

  return (
    <section ref={root} className="stock" data-tone="light" aria-labelledby="w3">
      <div className="stock-run">
        <div className="stock-stage">
          <Title name="stock"><h3 id="w3" className="stock-name" aria-label="Stock AI Analyst">{["Stock", "AI", "Analyst"].map((w) => <Fragment key={w}><span aria-hidden="true"><i>{w}</i></span>{" "}</Fragment>)}</h3></Title>
          <MarketDots scene=".stock-run" />
        </div>
      </div>
      <div className="stock-words">
        <p className="lead">Can a model tell whether the SENSEX will close higher tomorrow? I tested mine properly, and it could not.</p>
        <div>
          <p>I trained on 25 years of prices, locked away the final year and opened it once. The result was close to a coin flip, and the live app says so on its model card.</p>
          <p className="stack">scikit-learn, FastAPI, Next.js, TypeScript</p>
        </div>
        <div>
          <p className="actions"><Go className="btn dark" href="/stock-ai-analyst">Read the case study</Go><a className="btn quiet" href="https://ai-sensex-predictor.vercel.app/model">See the live model card</a></p>
          <p className="note">Educational project, not investment advice.</p>
        </div>
      </div>
    </section>
  );
}
