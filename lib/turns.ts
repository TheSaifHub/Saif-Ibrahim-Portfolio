/**
 * One heavy thing at a time. Canvases, videos and the skills physics register here, and only the one covering
 * the most of the screen may run. Everything else, and everything off screen or in a hidden tab, is stopped.
 */
type Turn = { el: Element; min: number; part: number; area: number; on: boolean; run: (on: boolean) => void };

const turns = new Set<Turn>();
let watch: IntersectionObserver | null = null, asked: Turn | null = null;

function choose() {
  if (asked && asked.part <= 0.1) asked = null;
  let best: Turn | null = null;
  if (!document.hidden) {
    if (asked) best = asked;
    else for (const t of turns) if (t.area > 0 && t.part >= t.min && (!best || t.area > best.area)) best = t;
  }
  // Stop the old one before starting the new one.
  for (const t of turns) if (t.on && t !== best) { t.on = false; t.run(false); }
  if (best && !best.on) { best.on = true; best.run(true); }
}

function start() {
  watch = new IntersectionObserver((list) => {
    for (const e of list) for (const t of turns) if (t.el === e.target) {
      t.area = e.isIntersecting ? e.intersectionRect.width * e.intersectionRect.height : 0;
      t.part = t.area ? e.intersectionRatio : 0;
    }
    choose();
  }, { threshold: [0, 0.1, 0.25, 0.45, 0.6, 0.75, 0.9, 1] });
  document.addEventListener("visibilitychange", choose);
}

/** `min` is how much of the element must show before it may run. `ask` puts it first, for when a visitor presses play. */
export function takeTurns(el: Element, run: (on: boolean) => void, min = 0) {
  if (!watch) start();
  const t: Turn = { el, min, part: 0, area: 0, on: false, run };
  turns.add(t); watch!.observe(el);
  return {
    ask: () => { if (t.part > 0.1) { asked = t; choose(); } },
    leave: () => {
      turns.delete(t); watch?.unobserve(el); if (asked === t) asked = null;
      if (!turns.size) { watch?.disconnect(); watch = null; document.removeEventListener("visibilitychange", choose); } else choose();
    },
  };
}
