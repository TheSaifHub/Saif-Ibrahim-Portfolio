"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { smooth } from "@/lib/motion";
import { site } from "@/lib/site";
import Go from "./Go";

const links = ["Work", "Experience", "Skills", "Contact"].map((name) => ({ name, href: `/#${name.toLowerCase()}` }));

/**
 * Floating pill. It narrows to the current section while you scroll down and opens again when you
 * scroll up, point at it or tab into it. On phones it opens a full-screen menu.
 */
export default function Nav() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [here, setHere] = useState("");
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setHere("");
    const head = bar.current!; head.dataset.small = "false";
    let last = scrollY, raf = 0, wasName = "", wasTone = "", shrunk = false; // tone and width are set directly, so scrolling renders nothing
    const touch = matchMedia("(hover: none)").matches;
    const marks = [...document.querySelectorAll<HTMLElement>("main [data-nav],main [data-tone],footer")];
    // Positions are measured only when the page changes size, so scrolling never asks for layout.
    let spots: { el: HTMLElement; top: number; end: number }[] = [], line = 0, fresh = false;
    const measure = () => {
      line = innerHeight * 0.45; fresh = true;
      spots = marks.map((el) => {
        const b = el.getBoundingClientRect(); let top = b.top + scrollY;
        if (getComputedStyle(el).position === "sticky") { // where it sits before it sticks
          top = el.parentElement!.getBoundingClientRect().top + scrollY;
          for (let p = el.previousElementSibling as HTMLElement | null; p; p = p.previousElementSibling as HTMLElement | null) top += p.offsetHeight;
        }
        return { el, top, end: top + b.height };
      });
    };
    const read = () => {
      cancelAnimationFrame(raf); raf = 0;
      if (!fresh) measure();
      const y = scrollY;
      if (Math.abs(y - last) > 6 || y < 80) { const s = y > last && y > 120; if (s !== shrunk) { shrunk = s; head.dataset.small = String(s); } if (touch) setOpen(false); last = y; }
      let name = "", tone = "light";
      for (const { el, top, end } of spots) {
        if (top > y + line) continue;
        if (el.dataset.nav !== undefined && end > y + line) name = el.dataset.nav;
        if (el.dataset.tone && top <= y + 38 && end > y + 38) tone = el.dataset.tone;
      }
      if (wasTone !== tone) { wasTone = tone; head.dataset.dark = String(tone === "dark"); }
      if (wasName !== name) { wasName = name; setHere(name); }
    };
    const moved = () => { fresh = false; raf ||= requestAnimationFrame(read); };
    // Capturing puts this ahead of GSAP, so the position is read before any style changes.
    const first = { passive: true, capture: true };
    const size = new ResizeObserver(moved); size.observe(document.body);
    const tones = new MutationObserver(() => read()); // the hero changes its tone after this has run
    marks.forEach((el) => tones.observe(el, { attributeFilter: ["data-tone"] }));
    read();
    addEventListener("scroll", read, first); addEventListener("resize", moved);
    return () => { cancelAnimationFrame(raf); size.disconnect(); tones.disconnect(); removeEventListener("scroll", read, first); removeEventListener("resize", moved); };
  }, [path]);

  const show = () => { menu.current?.showModal(); smooth.lenis?.stop(); };
  // Scrolling restarts before the link's own handler runs, or restarting would cancel its scroll.
  const hide = useCallback(() => { menu.current?.close(); smooth.lenis?.start(); }, []);
  useEffect(() => { // leaving phone width closes the menu
    const wide = matchMedia("(min-width: 761px)");
    wide.addEventListener("change", hide);
    return () => wide.removeEventListener("change", hide);
  }, [hide]);

  const label = here || (path === "/" ? "Saif Ibrahim" : "Case study");
  return (
    <>
      <header ref={bar} className="nav" data-open={open} onPointerEnter={() => setOpen(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
        onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <div className="nav-pill">
          <div className="nav-full">
            <Go className="nav-name" href="/">Saif Ibrahim</Go>
            <nav className="nav-links" aria-label="Main">
              {links.map((l) => <Go key={l.name} href={l.href} aria-current={here === l.name ? "true" : undefined} onClick={() => setOpen(false)}>{l.name}</Go>)}
            </nav>
          </div>
          <span className="nav-here" aria-hidden="true">{label}</span>
          <button type="button" className="nav-menu" aria-haspopup="dialog" onClick={show}>Menu</button>
        </div>
      </header>
      <dialog ref={menu} className="menu" aria-label="Menu" onClose={() => smooth.lenis?.start()} data-lenis-prevent>
        <div className="menu-top"><span className="nav-name">Saif Ibrahim</span><button type="button" onClick={hide}>Close</button></div>
        <nav aria-label="Main">
          {links.map((l) => <Go key={l.name} href={l.href} aria-current={here === l.name ? "true" : undefined} onClick={hide}>{l.name}</Go>)}
        </nav>
        <p><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.github}>GitHub</a><a href={site.linkedin}>LinkedIn</a></p>
      </dialog>
    </>
  );
}
