import type { Metadata } from "next";
import Link from "next/link";
import { Forklaringar, Teknik } from "@/components/Forklaringar";
import { Forlopp } from "@/components/Forlopp";
import { Kommentarer } from "@/components/Kommentarer";
import { Ram } from "@/components/Ram";
import { Rik } from "@/components/Rik";
import { InstrumentSkop } from "@/components/Skop";
import { artikel, artiklar, belagg, belaggI, kallor as allaKallor, ledet, profil, sajt } from "@/lib/innehall";
import { datum, hart, punkt } from "@/lib/text";
import type { Block } from "@/lib/typer";

export const dynamicParams = false;
export const generateStaticParams = () => artiklar.map(a => ({ slug: a.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = artikel((await params).slug);
  const og = `/og/artikel-${a.slug}.png`;
  return {
    title: a.rubrik, description: a.ingress, alternates: { canonical: `/artikel/${a.slug}` },
    openGraph: { type: "article", title: a.rubrik, description: a.ingress, publishedTime: a.publicerad, modifiedTime: a.uppdaterad, images: [{ url: og, width: 1200, height: 630, alt: a.rubrik }] },
    twitter: { card: "summary_large_image", title: a.rubrik, description: a.ingress, images: [og] },
  };
}

function Stycke({ b, nr }: { b: Block; nr: number }) {
  if (b.typ === "rubrik") return <h2 className="avsnitt"><span>{String(nr).padStart(2, "0")}</span>{hart(b.text)}</h2>;
  if (b.typ === "varning") return <aside className="obs"><h3>{b.rubrik}</h3><p><Rik text={b.text} /></p></aside>;
  if (b.typ === "bild") {
    const k = allaKallor[b.kalla];
    return <figure className="bild"><img src={b.src} alt={b.alt} loading="lazy" /><figcaption>{hart(b.text)} <span>Källa: <a href={k.url} rel="noopener">{k.utgivare}</a>{b.belagg && <> · <a className="ev" href={`/belagg#${b.belagg}`} data-belagg={b.belagg}>Visa belägget</a></>}</span></figcaption></figure>;
  }
  return <>{b.typ === "del" && <h3>{hart(b.namn)}</h3>}<p><Rik text={b.text} /></p></>;
}
function Rost({ id }: { id: string }) {
  const b = belagg[id], citat = b.text.startsWith("”");
  return <figure>{citat ? <blockquote>{hart(b.text)}</blockquote> : <p>{hart(b.text)}</p>}
    <figcaption>{punkt(b.vem)} <a className="ev" href={`/belagg#${b.id}`} data-belagg={b.id}>{citat ? "Originalet" : "Belägg"}</a></figcaption></figure>;
}

export default async function Page({ params }: P) {
  const a = artikel((await params).slug), alla = belaggI(a);
  const kallor = [...new Map(alla.map(b => [b.kalla, b.k])).values()];
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.rubrik, description: a.ingress, inLanguage: "sv", datePublished: a.publicerad, dateModified: a.uppdaterad,
    mainEntityOfPage: `${sajt.url}/artikel/${a.slug}`, author: { "@type": "Organization", name: sajt.namn, url: sajt.url }, publisher: { "@type": "Organization", name: sajt.namn, url: sajt.url },
    citation: kallor.map(k => ({ "@type": "CreativeWork", name: k.titel, url: k.url, publisher: k.utgivare })) };
  return (
    <Ram led={a.led} belagg={alla}>
      <article>
        <div className="huvud"><div><p className="kicker"><Link href={`/led/${a.led}`}>{ledet(a.led).namn}</Link> · {datum(a.publicerad)}</p><h1>{hart(a.rubrik)}</h1></div><p className="under">{hart(a.kort)}</p></div>
        {a.instrument && <InstrumentSkop i={a.instrument} />}
        <div className="text">{a.block.map((b, i) => <Stycke key={i} b={b} nr={a.block.slice(0, i + 1).filter(x => x.typ === "rubrik").length} />)}</div>
        {a.teknik && <Teknik t={a.teknik} />}
        {a.forklaringar && <Forklaringar f={a.forklaringar} />}
        {a.forlopp && <Forlopp rubrik={a.forlopp.rubrik}
          handelser={a.forlopp.poster.flatMap(p => p.slag === "handelse" ? [{ datum: p.datum.replace(/ \d{4}$/, ""), nod: <><h3>{p.rubrik}</h3><p><Rik text={p.text} /></p></> }] : [])}
          roster={a.forlopp.poster.flatMap(p => p.slag === "rost" ? [<Rost key={p.belagg} id={p.belagg} />] : [])} />}
        <section className="bred"><h2 className="del">Öppna frågor</h2><ol className="fragor">{a.fragor.map((f, i) => <li key={f}><span>{i + 1}</span><p>{hart(f)}</p></li>)}</ol></section>
        <section className="bred">
          <h2 className="del">Följ vidare</h2><ul className="listor">{a.profiler.map(profil).map(p => <li key={p.id} className="egen"><Link href={`/profil/${p.id}`}>{p.namn}</Link><span>Profil</span></li>)}</ul>
          <details><summary>{kallor.length} källor och så gjordes artikeln</summary><div>
            <ol className="srcs">{kallor.map(k => <li key={k.url}><b>{k.utgivare}</b> <a href={k.url} rel="noopener" lang="en">{k.titel}</a></li>)}</ol>
            <p>{a.tillkomst}</p>
            <ul className="hist">{a.historik.map(h => <li key={h.text}><b>{datum(h.datum)}</b> {h.text} <Link href="/rattelser">Se rättelserna</Link></li>)}</ul>
          </div></details>
        </section>
        <Kommentarer slug={a.slug} />
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </Ram>
  );
}
