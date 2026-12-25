"use client";
/**
 * Adapted from React Bits "FallingText" (TS-CSS). Changes: the pieces are the skill tags, they drop when the pit
 * scrolls into view, matter-js loads only then, and the loop stops once everything has settled or left the screen.
 */
import { useEffect, useRef } from "react";
import { LITE, MOTION, whenCalm } from "@/lib/motion";
import { takeTurns } from "@/lib/turns";
import type { Body, Constraint } from "matter-js";

export type SkillGroup = { name: string; items: string[] };
const STEP = 1000 / 60;

export default function SkillPit({ groups }: { groups: SkillGroup[] }) {
  const pit = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = pit.current!, ok = matchMedia(MOTION);
    let stop = () => {}, cancel = () => {}, gone = false, loading = false;

    const build = async () => {
      const M = (await import("matter-js")).default;
      if (gone) return;
      const lite = matchMedia(LITE).matches, tags = [...el.querySelectorAll<HTMLElement>("span")], W = el.clientWidth, H = el.clientHeight;
      const engine = M.Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.1 }, ...(lite && { positionIterations: 4, velocityIterations: 3 }) });
      const wall = (x: number, y: number, w: number, h: number) => M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.7 });
      M.Composite.add(engine.world, [wall(W / 2, H + 100, W + 800, 200), wall(-100, H / 2 - 2000, 200, 6000), wall(W + 100, H / 2 - 2000, 200, 6000)]);
      let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const pieces = tags.map((tag, i) => {
        const w = tag.offsetWidth, h = tag.offsetHeight;
        const body = M.Bodies.rectangle(w / 2 + 6 + rnd() * (W - w - 12), -60 - i * 46, w, h, { ...(!lite && { chamfer: { radius: Math.min(h / 2 - 1, 14) } }), restitution: 0.28, friction: 0.45, frictionAir: 0.012, density: 0.0014, angle: (rnd() - 0.5) * 0.9 });
        return { tag, body, w, h };
      });
      M.Composite.add(engine.world, pieces.map((p) => p.body));

      let raf = 0, last = 0, bank = 0, seen = false, calm = 0, held: Constraint | null = null, id = -1;
      const paint = (all = false) => pieces.forEach(({ tag, body, w, h }) => { if (all || !body.isSleeping) tag.style.transform = `translate3d(${(body.position.x - w / 2).toFixed(1)}px,${(body.position.y - h / 2).toFixed(1)}px,0) rotate(${body.angle.toFixed(3)}rad)`; });
      const tick = (t: number) => {
        bank = Math.min(bank + Math.max(0, t - last), lite ? STEP * 1.5 : 50); last = t; // phones: never more than one step a frame
        while (bank >= STEP) {
          M.Engine.update(engine, STEP); bank -= STEP;
          calm = !held && pieces.every((p) => p.body.isSleeping || (p.body.speed < 0.08 && p.body.angularSpeed < 0.002)) ? calm + 1 : 0;
        }
        paint();
        // Settled for half a second: put every tag to sleep and stop until one is picked up.
        if (calm > 30) { pieces.forEach((p) => M.Sleeping.set(p.body, true)); calm = 0; raf = 0; } else raf = requestAnimationFrame(tick);
      };
      const wake = () => { if (seen && !raf && (held || pieces.some((p) => !p.body.isSleeping))) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      const rest = () => { cancelAnimationFrame(raf); raf = 0; };

      const spot = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
      const down = (e: PointerEvent) => {
        const p = pieces.find((q) => q.tag === e.target);
        if (!p || held) return;
        const at = spot(e), body: Body = p.body;
        pieces.forEach((q) => M.Sleeping.set(q.body, false));
        held = M.Constraint.create({ pointA: at, bodyB: body, pointB: { x: at.x - body.position.x, y: at.y - body.position.y }, length: 0, stiffness: 0.16, damping: 0.1 });
        M.Composite.add(engine.world, held); id = e.pointerId; el.setPointerCapture(id); el.dataset.held = ""; wake();
      };
      const move = (e: PointerEvent) => { if (held && e.pointerId === id) { const at = spot(e); held.pointA = { x: Math.min(W - 4, Math.max(4, at.x)), y: Math.min(H - 4, at.y) }; } };
      const up = (e: PointerEvent) => { if (held && e.pointerId === id) { M.Composite.remove(engine.world, held); held = null; delete el.dataset.held; } };
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      paint(true); el.dataset.live = "";
      const turn = takeTurns(el, (on) => { seen = on; if (on) wake(); else rest(); });
      stop = () => {
        turn.leave(); rest(); delete el.dataset.live; delete el.dataset.held;
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
        M.Composite.clear(engine.world, false); M.Engine.clear(engine); stop = () => {};
      };
    };

    const start = () => { if (loading || !ok.matches) return; loading = true; cancel = whenCalm(() => build().catch(() => {}), 900); };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); }, { threshold: 0.4 });
    near.observe(el);
    // A new width drops the tags again.
    let width = el.clientWidth, timer = 0;
    const size = new ResizeObserver(() => { if (el.clientWidth === width) return; width = el.clientWidth; clearTimeout(timer); timer = window.setTimeout(() => { if (loading) { stop(); if (ok.matches) build().catch(() => {}); } }, 250); });
    size.observe(el);
    return () => { gone = true; cancel(); clearTimeout(timer); near.disconnect(); size.disconnect(); stop(); };
  }, []);

  return (
    <div ref={pit} className="pit" aria-hidden="true">
      {groups.flatMap((g, i) => g.items.map((s) => <span key={s} className={`k${i}`}>{s}</span>))}
    </div>
  );
}
