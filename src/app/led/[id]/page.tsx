import type { Metadata } from "next";
import Link from "next/link";
import { Ram } from "@/components/Ram";
import { artiklar, dagar, kedjan, ledet, profiler } from "@/lib/innehall";
import { datum, hart } from "@/lib/text";

export const dynamicParams = false;
export const generateStaticParams = () => kedjan.map(l => ({ id: l.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const l = ledet((await params).id); return { title: l.namn, description: l.text, alternates: { canonical: `/led/${l.id}` } }; }

export default async function Page({ params }: P) {
  const l = ledet((await params).id), n = kedjan.indexOf(l), fore = kedjan[n - 1], efter = kedjan[n + 1];
  const a = artiklar.filter(x => x.led === l.id), p = profiler.filter(x => x.led === l.id), s = dagar.flatMap(d => d.signaler).filter(x => x.led === l.id);
  return (
    <Ram led={l.id}>
      <div className="headl"><h1>{l.namn}</h1></div>
      <div className="lead lead--led"><p className="when">Avdelning {n + 1} av {kedjan.length}</p><div className="stand"><p>{l.fraga}</p><p className="las">{l.text}</p></div></div>
      <section className="kort"><h2>Artiklar</h2>{a.length ? <ul>{a.map(x => <li key={x.slug}><Link href={`/artikel/${x.slug}`}><b>{hart(x.rubrik)}</b></Link><p>{hart(x.kort)}</p></li>)}</ul> : <p>Vi har inte publicerat något här ännu.</p>}</section>
      {p.length > 0 && <section className="kort"><h2>Profiler</h2><ul>{p.map(x => <li key={x.id}><Link href={`/profil/${x.id}`}><b>{x.namn}</b></Link><p>{x.roll}</p></li>)}</ul></section>}
      {s.length > 0 && <section className="kort"><h2>Nyheter vi har sett</h2><p>Vi har inte prövat uppgifterna. Länkarna går till andras texter.</p><ul>{s.map(x => <li key={x.url}><a href={x.url} rel="noopener" lang="en">{x.titel}</a><p>{x.utgivare}, {datum(x.datum)}</p></li>)}</ul></section>}
      <nav className="grannar" aria-label="Avdelningarna intill">{fore ? <Link href={`/led/${fore.id}`}><span>Föregående avdelning</span>{fore.namn}</Link> : <span />}{efter && <Link href={`/led/${efter.id}`}><span>Nästa avdelning</span>{efter.namn}</Link>}</nav>
    </Ram>
  );
}
