"use client";
import { useState, type ReactNode } from "react";

/** Förloppet som ett band med datum, och rösterna som kort. */
export function Forlopp({ rubrik, handelser, roster }: { rubrik: string; handelser: { datum: string; nod: ReactNode }[]; roster: ReactNode[] }) {
  const [vald, valj] = useState(Math.max(0, handelser.length - 2));
  return <>
    {handelser.length > 0 && <section className="bred"><h2 className="del">{rubrik}</h2>
      <div className="tejp" role="group" aria-label="Datum" style={{ gridTemplateColumns: `repeat(${handelser.length}, 1fr)` }}>{handelser.map((h, i) => <button key={i} type="button" aria-pressed={vald === i} onClick={() => valj(i)}><b />{h.datum}</button>)}</div>
      {handelser.map((h, i) => <div key={i} className={vald === i ? "ruta vald" : "ruta"}>{h.nod}</div>)}
    </section>}
    {roster.length > 0 && <section className="bred"><h2 className="del">Röster</h2><div className="roster">{roster}</div></section>}
  </>;
}
