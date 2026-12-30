import type { Metadata } from "next";
import Link from "next/link";
import { Ram } from "@/components/Ram";
import { Rik } from "@/components/Rik";
import { SerieSkop } from "@/components/Skop";
import { artikel, belaggI, ledet, profil, profiler } from "@/lib/innehall";
import { linsMeta } from "@/lib/linser";
import { datum, hart } from "@/lib/text";

export const dynamicParams = false;
export const generateStaticParams = () => profiler.map(p => ({ id: p.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = profil((await params).id);
  const og = `/og/profil-${p.id}.png`;
  return {
    title: p.namn, description: p.roll, alternates: { canonical: `/profil/${p.id}` },
    openGraph: { type: "article", title: p.namn, description: p.roll, images: [{ url: og, width: 1200, height: 630, alt: p.namn }] },
    twitter: { card: "summary_large_image", title: p.namn, description: p.roll, images: [og] },
  };
}

export default async function Page({ params }: P) {
  const p = profil((await params).id), m = linsMeta(p.lins);
  return (
    <Ram led={p.led} belagg={belaggI(p)}>
      <div className="headl"><h1>{p.namn}</h1></div>
      {p.instrument && <SerieSkop i={p.instrument} />}
      <div className="lead"><p className="when"><Link href={`/led/${p.led}`}>{ledet(p.led).namn}</Link>{m && <><br /><Link href={`/jamfor/${m.id}`}>Jämför: {m.plural}</Link></>}<br />Uppdaterad {datum(p.andringar[0].datum)}</p>
        <div className="stand"><p>{p.roll}</p><p className="las">{p.ingress}</p></div></div>
      <dl className="lage">{p.lage.map(l => <div key={l.namn}><dt>{l.namn}</dt><dd><a className="ev" href={`/belagg#${l.belagg}`} data-belagg={l.belagg}>{hart(l.varde)}</a>{l.not && <span>{hart(l.not)}</span>}</dd></div>)}</dl>
      <div className="body">{p.avsnitt.map(a => <div className="row" key={a.rubrik}><div className="txt"><h2>{a.rubrik}</h2><p><Rik text={a.text} /></p></div></div>)}</div>
      <section className="end">
        <div><h2>Härnäst</h2><ul className="openq">{p.harnast.map(h => <li key={h.nar}><b>{h.nar}</b><br /><Rik text={h.text} /></li>)}</ul></div>
        <div><h2>Vad som ändrats</h2><ul className="openq">{p.andringar.map(x => <li key={x.text}><b>{datum(x.datum)}</b><br />{hart(x.text)}{x.artikel && <> <Link href={`/artikel/${x.artikel}`}>{hart(artikel(x.artikel).rubrik)}</Link></>}</li>)}</ul></div>
      </section>
    </Ram>
  );
}
