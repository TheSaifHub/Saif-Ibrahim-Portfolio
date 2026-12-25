import type { ReactNode } from "react";
import Go from "./Go";
import Title from "./Title";

/** What the three case studies share. Each page writes its own opening. */
export default function CaseStudy({ opening, next, children }: { opening: ReactNode; next: { href: string; tone: "light" | "dark"; look: string; name: ReactNode; label: string }; children: ReactNode }) {
  return (
    <article className="case">
      {opening}
      {children}
      <nav className={`next ${next.look}`} data-tone={next.tone} aria-label="More work"><p>Next project</p><Go href={next.href} aria-label={next.label}>{next.name}</Go></nav>
    </article>
  );
}

export function Facts({ items }: { items: [string, string][] }) {
  return <dl className="meta">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function Chapter({ title, children, look = "" }: { title: string; children: ReactNode; look?: string }) {
  return <section className={`chapter ${look}`} data-tone={look === "on-burgundy" ? "dark" : "light"}><h2>{title}</h2><div className="prose">{children}</div></section>;
}

/** Two figures from the text as bars that start at zero. */
export function Versus({ label, rows, max }: { label: string; max: number; rows: { value: number; show: string; text: string; hot?: boolean }[] }) {
  return (
    <figure className="versus" role="img" aria-label={label}>
      {rows.map((r) => <div key={r.show} className={r.hot ? "hot" : undefined}><b>{r.show}</b><span>{r.text}</span><i style={{ transform: `scaleX(${r.value / max})` }} /></div>)}
    </figure>
  );
}

export const names = {
  dawat: <Title name="dawat"><span className="t-dawat">Dawat</span></Title>,
  rip: <span className="t-rip"><Title name="rip"><span>Rip</span></Title><Title name="watch"><span>Watch</span></Title></span>,
  stock: <Title name="stock"><span className="t-stock">Stock AI Analyst</span></Title>,
};
