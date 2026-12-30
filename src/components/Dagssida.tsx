import Link from "next/link";
import { artiklar, artikel, belaggI, dagar, kedjan, ledet, profiler } from "@/lib/innehall";
import { datum, hart, stor, tal } from "@/lib/text";
import type { Artikel, Dag } from "@/lib/typer";
import { Radio } from "./Radio";
import { Ram } from "./Ram";
import { InstrumentSkop } from "./Skop";

/** Nästa nyhet, med en nivåmätare när den har två jämförbara tal. */
function Kort({ a }: { a: Artikel }) {
  const i = a.instrument?.typ === "trappa" ? a.instrument : undefined;
  return <section className={i ? "tva" : "tva tva--ensam"}>
    <div><p className="kicker">{ledet(a.led).namn}</p><h2><Link href={`/artikel/${a.slug}`}>{hart(a.rubrik)}</Link></h2></div>
    {i && <figure className="vu">
      <figcaption><span>{i.till.etikett}</span><a className="ev" href={`/belagg#${i.till.belagg}`} data-belagg={i.till.belagg}>{tal(i.till.varde)}&nbsp;{i.enhet}</a></figcaption>
      <div className="bana"><div className="fyll" style={{ width: `${i.till.varde / i.tak * 100}%` }} /><div className="markor" style={{ left: `${i.fran.varde / i.tak * 100}%` }}><em>{i.fran.etikett}</em></div></div>
      <div className="grad" aria-hidden="true"><span style={{ left: 0 }}>0</span><span style={{ left: "100%" }}>{tal(i.tak)}</span></div>
    </figure>}
  </section>;
}

/** Förstasidan för en dag. Filen i content/dagar bestämmer vad som är huvudnyhet, nytt, uppdaterat och signaler. */
export function Dagssida({ dag }: { dag: Dag }) {
  const h = artikel(dag.huvud), aldre = dagar[dagar.findIndex(d => d.datum === dag.datum) + 1];
  const ovriga = dag.nytt.filter(s => s !== dag.huvud).map(artikel);
  const stationer = kedjan.map(l => {
    const a = artiklar.filter(x => x.led === l.id && x.slug !== dag.huvud), s = dag.signaler.filter(x => x.led === l.id);
    const p = profiler.filter(x => x.led === l.id && dag.uppdaterat.includes(x.id));
    return { id: l.id, namn: l.namn, lista: <ul className="listor">
      {a.map(x => <li key={x.slug} className="egen"><Link href={`/artikel/${x.slug}`}>{hart(x.rubrik)}</Link><span>Positronic</span></li>)}
      {p.map(x => <li key={x.id} className="egen"><Link href={`/profil/${x.id}`}>{x.namn}</Link><span>Profil, uppdaterad</span></li>)}
      {s.map(x => <li key={x.url}><a href={x.url} rel="noopener" lang="en">{x.titel}</a><span>{x.utgivare}</span></li>)}
      <li className="alla"><Link href={`/led/${l.id}`}>Hela avdelningen</Link></li>
    </ul> };
  });
  return (
    <Ram belagg={belaggI([h.instrument, ...ovriga.map(a => a.instrument)])} datumrad={stor(datum(dag.datum, true))}>
      <div className="huvud"><div><p className="kicker"><Link href={`/led/${h.led}`}>{ledet(h.led).namn}</Link></p><h1><Link href={`/artikel/${h.slug}`}>{hart(h.rubrik)}</Link></h1></div><p className="under">{hart(h.kort)}</p></div>
      {h.instrument && <InstrumentSkop i={h.instrument} />}
      <p className="las"><Link className="tangent" href={`/artikel/${h.slug}`}>Läs artikeln</Link></p>
      <Radio stationer={stationer} start={Math.max(0, kedjan.findIndex(l => l.id === h.led))} />
      {ovriga.map(a => <Kort key={a.slug} a={a} />)}
      {aldre && <p className="aldre"><Link href={`/dag/${aldre.datum}`}>Förstasidan {datum(aldre.datum)}</Link></p>}
    </Ram>
  );
}
