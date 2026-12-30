import type { Metadata } from "next";
import Link from "next/link";
import { Ram } from "@/components/Ram";
import { artikel, rattelser } from "@/lib/innehall";
import { datum, hart } from "@/lib/text";

export const metadata: Metadata = { title: "Rättelser", description: "Fel vi har hittat, och vad vi gjorde åt dem." };
export default function Page() {
  return <Ram><div className="headl"><h1>Rättelser</h1></div>
    <div className="lead"><p className="when">Senast {datum(rattelser[0].datum)}</p><div className="stand"><p>Här står fel vi har hittat och vad vi gjorde åt dem, också de som rättades före publicering.</p></div></div>
    {rattelser.map(r => <section className="ratt" key={r.datum + r.artikel}><h2><Link href={`/artikel/${r.artikel}`}>{hart(artikel(r.artikel).rubrik)}</Link></h2><p>{datum(r.datum)}, {r.skede}</p>
      <ol>{r.poster.map(p => <li key={p.fel}><p>{hart(p.fel)}</p><p><b>Nu:</b> {hart(p.ratt)}</p></li>)}</ol></section>)}</Ram>;
}
