"use client";
import { useRef } from "react";
import { clamp01, gsap, guardWords, LITE, MOTION, useGSAP, WIDE } from "@/lib/motion";
import Film from "../Film";
import Go from "../Go";
import Title from "../Title";
import Water from "../Water";

const N = 28;
/** A band of water that opens from the middle. 0 is shut, 1 shows the whole picture. */
function mask(open: number) {
  if (open >= 1) return "none";
  const swell = Math.sin(Math.PI * clamp01(open)) ** 0.6 * 7, edge = (i: number, s: number) => {
    const x = i / N, w = Math.sin(x * 9 + open * 11 + s) * 0.6 + Math.sin(x * 21 - open * 8 + s * 2) * 0.4;
    return 50 + s * (50 * open * 1.14 - swell * 0.5) + w * swell;
  };
  const top = Array.from({ length: N + 1 }, (_, i) => `${((i / N) * 100).toFixed(1)}% ${edge(i, -1).toFixed(2)}%`);
  const low = Array.from({ length: N + 1 }, (_, i) => `${(((N - i) / N) * 100).toFixed(1)}% ${edge(N - i, 1).toFixed(2)}%`);
  return `polygon(${[...top, ...low].join(",")})`;
}

/** Phones: a plain rectangle that opens from the middle. */
const slit = (open: number) => (open >= 1 ? "none" : `inset(${(50 - 50 * open).toFixed(2)}% 0%)`);

/** Burgundy. The name is one word across the screen until the water opens and carries its halves apart. */
export default function RipScene({ code }: { code: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION, wide: WIDE, lite: LITE }, (ctx) => {
      const { motion, wide, lite } = ctx.conditions as { motion: boolean; wide: boolean; lite: boolean };
      if (!motion) return;
      const el = root.current!, q = gsap.utils.selector(el);
      const [rip, watch] = q(".rip-name > span") as HTMLElement[], video = q("video")[0] as HTMLElement, keys = q(".film-keys");
      const state = { open: 0 }, paint = () => { video.style.clipPath = (lite ? slit : mask)(state.open); };
      paint();
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: wide ? el : q(".rip-run")[0], start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });

      if (wide) {
        const cols = q(".rip-words > div") as HTMLElement[], words = q(".rip-words > div > *") as HTMLElement[], film = q(".rip-film")[0] as HTMLElement;
        // Each half drifts in from its own side.
        gsap.from([rip, watch], { xPercent: (i) => (i ? 60 : -90), ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top top", scrub: true } });
        const em = () => parseFloat(getComputedStyle(rip).fontSize), size = () => cols[1].offsetWidth / (3.46 * em());
        const x = (half: HTMLElement, i: number) => () => cols[i].offsetLeft - half.offsetLeft - (half.offsetParent as HTMLElement).offsetLeft - [0.024, 0.011][i] * em() * size();
        const y = (half: HTMLElement) => () => film.offsetTop - (half.offsetParent as HTMLElement).offsetTop - half.offsetTop - 0.062 * em() * size(); // capitals level with the top of the film
        gsap.set(words, { opacity: 0, y: 40 });
        tl.to(state, { open: 1, duration: 0.44, ease: "power1.inOut", onUpdate: paint }, 0.2) // the water follows once the halves have begun to part
          .to(rip, { x: x(rip, 0), y: y(rip), scale: size, duration: 0.4, ease: "power2.inOut" }, 0.04)
          .to(watch, { x: x(watch, 1), y: y(watch), scale: size, duration: 0.4, ease: "power2.inOut" }, 0.04)
          .fromTo(keys, { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.6)
          .to(words, { opacity: 1, y: 0, duration: 0.12, stagger: 0.02, ease: "power2.out" }, 0.6)
          .to({}, { duration: 0.1 });
        const free = guardWords(el, cols, tl, 0.66);
        return () => { free(); video.style.clipPath = ""; };
      }
      gsap.from([rip, watch], { xPercent: (i) => (i ? 30 : -60), ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top top", scrub: true } });
      tl.to(state, { open: 1, duration: 0.8, ease: "power1.inOut", onUpdate: paint }, 0).fromTo(keys, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.72).to({}, { duration: 0.15 });
      return () => { video.style.clipPath = ""; };
    });
  }, { scope: root });

  return (
    <section ref={root} className="rip" data-tone="dark" aria-labelledby="w2">
      <div className="rip-run">
        <div className="rip-stage">
          <Water />
          <h3 id="w2" className="rip-name" aria-label="RipWatch"><Title name="rip"><span aria-hidden="true">Rip</span></Title><Title name="watch"><span aria-hidden="true">Watch</span></Title></h3>
          <div className="rip-film"><Film src="/video/ripwatch.mp4" poster="/img/ripwatch-poster.webp" label="74-second captioned explainer: what a rip current is, how RipWatch looks for one, and what it still misses" /></div>
        </div>
      </div>
      <div className="rip-words">
        <div>
          <p className="lead">The calmest-looking gap in the waves can be the most dangerous. RipWatch is learning to spot it on video.</p>
          <p className="stack">OpenCV 5, YOLO26 segmentation, PyTorch, ONNX</p>
        </div>
        <div>
          <p>I own the computer vision for this OpenCV AI Competition 2026 project. I checked 18,389 images, trained a segmentation model, and rebuilt its inference in OpenCV 5 to match PyTorch.</p>
          <p className="actions"><Go className="btn" href="/ripwatch">Read the case study</Go><a className="btn quiet" href={code}>View the code</a></p>
          <p className="note">Research prototype. Not for real beach safety decisions.</p>
        </div>
      </div>
    </section>
  );
}
