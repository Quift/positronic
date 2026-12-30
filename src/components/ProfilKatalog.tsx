"use client";
import Link from "next/link";
import { useState } from "react";
import type { LinsMeta } from "@/lib/linser";
import type { Profil } from "@/lib/typer";
import { datum, hart } from "@/lib/text";

export function ProfilKatalog({ profiler, linser }: { profiler: Profil[]; linser: readonly LinsMeta[] }) {
  const [vald, valj] = useState<string>("alla");
  const aktiva = linser.filter(l => profiler.some(p => p.lins === l.id));
  const synliga = vald === "alla" ? profiler : profiler.filter(p => p.lins === vald);
  const aktivMeta = linser.find(l => l.id === vald);

  return (
    <section className="katalog">
      {aktiva.length > 0 && (
        <div className="flowhead">
          <div className="filter" role="group" aria-label="Filtrera på profillins">
            <button type="button" aria-pressed={vald === "alla"} onClick={() => valj("alla")}>Alla ({profiler.length})</button>
            {aktiva.map(l => {
              const n = profiler.filter(p => p.lins === l.id).length;
              return <button key={l.id} type="button" aria-pressed={vald === l.id} onClick={() => valj(l.id)}>{l.plural} ({n})</button>;
            })}
          </div>
          {aktivMeta && <p className="jamfor-link"><Link href={`/jamfor/${aktivMeta.id}`}>Jämför {aktivMeta.plural.toLowerCase()} sida vid sida</Link></p>}
        </div>
      )}
      <ul className="katalog__lista">
        {synliga.map(p => {
          const m = linser.find(l => l.id === p.lins);
          return (
            <li key={p.id}>
              <div className="katalog__head">
                <p className="katalog__meta">{m ? <Link href={`/jamfor/${m.id}`}>{m.namn}</Link> : p.led} · Uppdaterad {datum(p.andringar[0].datum)}</p>
                <h2><Link href={`/profil/${p.id}`}>{p.namn}</Link></h2>
                <p className="katalog__roll">{p.roll}</p>
              </div>
              <dl className="katalog__lage">
                {p.lage.slice(0, 4).map(l => (
                  <div key={l.namn}><dt>{l.namn}</dt><dd>{hart(l.varde)}</dd></div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
