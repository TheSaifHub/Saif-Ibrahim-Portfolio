"use client";
import { useEffect, useState } from "react";
import { MOTION } from "@/lib/motion";

export type Work = { name: string; text: string; links: [string, string][] };

/**
 * One row is always open, so the list keeps its height and nothing jumps under the pointer.
 * Pointing, focusing or tapping opens a row. Without scripts or with reduced motion every row is open.
 */
export default function SmallWorks({ items }: { items: Work[] }) {
  const [open, setOpen] = useState(0);
  const [folds, setFolds] = useState(false);
  useEffect(() => {
    const m = matchMedia(MOTION), set = () => setFolds(m.matches);
    set(); m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);

  return (
    <ul className="works" data-folds={folds || undefined}>
      {items.map((w, i) => {
        const on = !folds || open === i;
        return (
          <li key={w.name} data-open={on} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}>
            <h3><button type="button" aria-expanded={on} aria-controls={`work-${i}`} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(i); }} onClick={() => setOpen(i)}>{w.name}</button></h3>
            <div id={`work-${i}`} className="works-more"><div>
              <p>{w.text}</p>
              <p className="works-links">{w.links.map(([label, href]) => <a key={label} href={href} aria-label={`${label}: ${w.name}`}>{label}</a>)}</p>
            </div></div>
          </li>
        );
      })}
    </ul>
  );
}
