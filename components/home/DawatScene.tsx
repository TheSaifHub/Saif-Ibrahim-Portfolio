"use client";
import { useRef } from "react";
import { gsap, guardWords, LITE, MOTION, useGSAP, WIDE } from "@/lib/motion";
import Film from "../Film";
import Go from "../Go";
import Title from "../Title";

/** Butter. The film starts small and tilted, grows into a handset, and the name slides behind it. */
export default function DawatScene() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION, wide: WIDE, lite: LITE }, (ctx) => {
      const { motion, wide, lite } = ctx.conditions as { motion: boolean; wide: boolean; lite: boolean };
      if (!motion) return;
      const q = gsap.utils.selector(root.current), run = q(".dawat-run")[0], el = root.current!;
      const vw = (n: number) => () => (innerWidth * n) / 100, vh = (n: number) => () => (innerHeight * n) / 100;
      const trigger = { trigger: wide ? el : run, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
      const name = q(".dawat-name")[0] as HTMLElement, phone = q(".dawat-phone")[0] as HTMLElement;

      // The approach, while the scene is still scrolling into place.
      if (!lite) gsap.from(q(".dawat-name i"), { yPercent: wide ? 60 : 40, ease: "none", stagger: 0.06, scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } });

      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: trigger });
      if (wide) {
        // At rest: handset right, and the name directly above the words, sharing their left edge and stopping short of the handset.
        const copy = q(".dawat-copy")[0] as HTMLElement, words = q(".dawat-copy > *") as HTMLElement[], em = () => parseFloat(getComputedStyle(name).fontSize);
        const left = () => words[0].offsetLeft;
        const size = () => (phone.offsetLeft - left() - Math.max(36, innerWidth * 0.04)) / (3.41 * em()); // 3.41em is the drawn width of the name
        const restX = () => left() - name.offsetLeft - 0.024 * em() * size();
        const restY = () => words[0].offsetTop - Math.max(26, innerHeight * 0.045) - 0.832 * em() * size() - name.offsetTop; // .832em down is where the letters stand
        const centre = () => (innerWidth - phone.offsetWidth) / 2 - phone.offsetLeft;
        gsap.set(words, { x: vw(-6), opacity: 0 });
        tl.fromTo(phone, { x: () => centre() - innerWidth * 0.17, y: vh(17), scale: 0.3, rotation: -16 }, { x: centre, y: 0, scale: 1, rotation: 0, duration: 0.46, ease: "power2.inOut" }, 0)
          .fromTo(name, { x: vw(36), y: vh(20), scale: 1 }, { x: 0, y: vh(20), scale: 1, duration: 0.5, ease: "power1.inOut" }, 0)
          .to(phone, { x: 0, duration: 0.24, ease: "power2.inOut" }, 0.5)
          .to(name, { x: restX, y: restY, scale: size, duration: 0.24, ease: "power2.inOut" }, 0.5)
          .to(words, { x: 0, opacity: 1, duration: 0.12, stagger: 0.025, ease: "power2.out" }, 0.66)
          .to({}, { duration: 0.06 });
        return guardWords(el, [copy], tl, 0.7);
      }
      tl.fromTo(phone, { y: vh(4), scale: 0.48, rotation: -13 }, { y: 0, scale: 1, rotation: 0, duration: 0.8, ease: "power2.inOut" }, 0)
        .fromTo(name, { x: vw(30), y: vh(6) }, { x: 0, y: 0, duration: 0.8, ease: "power2.inOut" }, 0)
        .to({}, { duration: 0.2 });
    });
  }, { scope: root });

  return (
    <section ref={root} className="dawat" data-tone="light" aria-labelledby="w1">
      <div className="dawat-run">
        <div className="dawat-stage">
          <Title name="dawat"><h3 id="w1" className="dawat-name" aria-label="Dawat">{[..."Dawat"].map((c, i) => <i key={i} aria-hidden="true">{c}</i>)}</h3></Title>
          <div className="dawat-phone"><Film phone src="/video/dawat.mp4" poster="/img/dawat-poster.webp" label="47-second captioned demo of Dawat: ordering biryani and dessert from two restaurants by chat" /></div>
        </div>
      </div>
      <div className="dawat-copy">
        <p className="lead">Order food by talking to it. Say “chicken biryani under ₹300” and it searches 1,100+ Hyderabad restaurants, then waits for your yes.</p>
        <p>I built all of it: the mobile app, the backend, the assistant, the wallet and live order tracking. The AI understands the request, but ordinary code checks every price.</p>
        <p className="stack">React Native, FastAPI, PostgreSQL, Supabase</p>
        <p className="actions"><Go className="btn" href="/dawat">Read the case study</Go><a className="btn quiet" href="https://dawat.expo.app">Open the app</a></p>
        <p className="note">Showcase app: restaurants are real, while menus, prices, orders and payments are simulated.</p>
      </div>
    </section>
  );
}
