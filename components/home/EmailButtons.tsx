"use client";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import Magnet from "../Magnet";

export default function EmailButtons() {
  const [said, setSaid] = useState("");
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(""), 4000); return () => clearTimeout(t); }, [said]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setSaid("Email address copied"); }
    catch { setSaid(`Copying is blocked here. The address is ${site.email}`); }
  };
  return (
    <div className="mail">
      <Magnet><a className="btn mail-big" href={`mailto:${site.email}`}>{site.email}</a></Magnet>
      <button type="button" className="btn quiet" onClick={copy}>Copy my email</button>
      <p role="status">{said}</p>
    </div>
  );
}
