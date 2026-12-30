"use client";
import { useState, type ReactNode } from "react";

const VAL = [["alla", "Allt"], ["handelse", "Händelser"], ["rost", "Röster"]] as const;

/** Tidslinjen. Allt visas utan skript; filtret döljer bara. */
export function Forlopp({ rubrik, poster }: { rubrik: string; poster: { slag: "handelse" | "rost"; nod: ReactNode }[] }) {
  const [f, valj] = useState<(typeof VAL)[number][0]>("alla");
  const blandat = new Set(poster.map(p => p.slag)).size > 1;
  return (
    <section className="flowsec">
      <div className="flowhead"><h2>{rubrik}</h2>
        {blandat && <div className="filter" role="group" aria-label="Visa">{VAL.map(([v, namn]) => <button key={v} type="button" aria-pressed={f === v} onClick={() => valj(v)}>{namn}</button>)}</div>}
      </div>
      <ol className="flow">{poster.map((p, i) => <li key={i} className={p.slag === "rost" ? "voice" : "event"} hidden={f !== "alla" && f !== p.slag}>{p.nod}</li>)}</ol>
    </section>
  );
}
