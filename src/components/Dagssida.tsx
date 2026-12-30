import Link from "next/link";
import { artiklar, artikel, belaggI, dagar, kedjan, ledet, profil, profiler } from "@/lib/innehall";
import { datum, hart, stor } from "@/lib/text";
import type { Dag } from "@/lib/typer";
import { Ram } from "./Ram";
import { InstrumentSkop } from "./Skop";

/** Förstasidan för en dag. Filen i content/dagar bestämmer vad som är huvudnyhet, nytt, uppdaterat och signaler. */
export function Dagssida({ dag }: { dag: Dag }) {
  const h = artikel(dag.huvud), aldre = dagar[dagar.findIndex(d => d.datum === dag.datum) + 1];
  const ovriga = dag.nytt.filter(s => s !== dag.huvud).map(artikel);
  return (
    <Ram belagg={belaggI(h.instrument)}>
      <div className="headl"><p className="dagen">{stor(datum(dag.datum, true))}</p><h1><Link href={`/artikel/${h.slug}`}>{hart(h.rubrik)}</Link></h1></div>
      {h.instrument && <InstrumentSkop i={h.instrument} />}
      <div className="lead"><p className="when"><Link href={`/led/${h.led}`}>{ledet(h.led).namn}</Link></p>
        <div className="stand"><p>{hart(h.ingress)}</p><p className="las"><Link href={`/artikel/${h.slug}`}>Läs hela genomgången</Link></p></div></div>
      {ovriga.length > 0 && <section className="kort"><h2>Mer i dag</h2><ul>{ovriga.map(a => <li key={a.slug}><Link href={`/artikel/${a.slug}`}><b>{hart(a.rubrik)}</b></Link><p>{hart(a.kort)}</p></li>)}</ul></section>}
      <section className="kedja" aria-labelledby="kedjan"><h2 id="kedjan">Senast i avdelningarna</h2>
        <p className="kedja__in">Fem spår genom AI och teknik: det vi har granskat och skrivit, samt nyheter vi har sett men inte prövat. Nyheterna länkar till andras texter.</p>
        <ol>{kedjan.map(l => {
          const p = profiler.filter(x => x.led === l.id), a = artiklar.filter(x => x.led === l.id), s = dag.signaler.filter(x => x.led === l.id);
          return <li key={l.id} className={a.length + p.length ? "har" : undefined}>
            <div className="kedja__led"><h3><Link href={`/led/${l.id}`}>{l.namn}</Link></h3><p>{l.fraga}</p></div>
            {a.length + p.length > 0 && <div className="kedja__egna">{a.map(x => <p key={x.slug}><Link href={`/artikel/${x.slug}`}>{hart(x.slug === dag.huvud ? x.kort : x.rubrik)}</Link></p>)}
              {p.map(x => <p key={x.id} className="prof"><Link href={`/profil/${x.id}`}>{x.namn}</Link>{dag.uppdaterat.includes(x.id) && <span>, profilen uppdaterad i dag</span>}</p>)}</div>}
            <ul className="kedja__sig">{s.map(x => <li key={x.url}><a href={x.url} rel="noopener" lang="en">{x.titel}</a><span>{x.utgivare}, {datum(x.datum).replace(/ \d{4}$/, "")}, på engelska</span></li>)}</ul>
          </li>;
        })}</ol>
      </section>
      {aldre && <p className="aldre"><Link href={`/dag/${aldre.datum}`}>Förstasidan {datum(aldre.datum)}</Link></p>}
    </Ram>
  );
}
