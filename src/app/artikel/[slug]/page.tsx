import type { Metadata } from "next";
import Link from "next/link";
import { Forlopp } from "@/components/Forlopp";
import { Kommentarer } from "@/components/Kommentarer";
import { Ram } from "@/components/Ram";
import { Rik } from "@/components/Rik";
import { InstrumentSkop } from "@/components/Skop";
import { artikel, artiklar, belagg, belaggI, kallor as allaKallor, ledet, profil, sajt } from "@/lib/innehall";
import { datum, hart, punkt } from "@/lib/text";
import type { Block, Post } from "@/lib/typer";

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

/** Källorna till ett stycke, i marginalen på breda skärmar. */
function Marginal({ text }: { text: string }) {
  const b = belaggI(text);
  return b.length > 0 && <aside className="notes" aria-hidden="true">{b.map(x => <p key={x.id}><b>{punkt(x.k.utgivare)}</b> {hart(x.text)}</p>)}</aside>;
}
function Stycke({ b }: { b: Block }) {
  if (b.typ === "rubrik") return <div className="row"><div className="txt"><h2>{hart(b.text)}</h2></div></div>;
  if (b.typ === "varning") return <div className="row"><div className="txt caution"><h3>{b.rubrik}</h3><p><Rik text={b.text} /></p></div></div>;
  if (b.typ === "bild") {
    const k = allaKallor[b.kalla];
    return <div className="row"><figure className="bild"><img src={b.src} alt={b.alt} loading="lazy" /><figcaption>{hart(b.text)} <span>Källa: <a href={k.url} rel="noopener">{k.utgivare}</a>{b.belagg && <> · <a className="ev" href={`/belagg#${b.belagg}`} data-belagg={b.belagg}>Visa belägget</a></>}</span></figcaption></figure></div>;
  }
  return <div className="row"><div className="txt">{b.typ === "del" && <h3>{hart(b.namn)}</h3>}<p><Rik text={b.text} /></p></div><Marginal text={b.text} /></div>;
}
function Postrad({ p }: { p: Post }) {
  if (p.slag === "handelse") return <><p className="date">{p.datum}</p><div className="vbody"><h3>{p.rubrik}</h3><p><Rik text={p.text} /></p></div></>;
  const b = belagg[p.belagg], citat = b.text.startsWith("”");
  return <><p className="date">{p.datum}</p><div className="vbody">
    {citat ? <blockquote>{hart(b.text)}</blockquote> : <p className="referat">{hart(b.text)}</p>}
    <p className="cite">{punkt(b.vem)} <a className="ev" href={`/belagg#${b.id}`} data-belagg={b.id}>{citat ? "Originalet på engelska" : "Visa belägget"}</a></p></div></>;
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
        <div className="headl"><h1>{hart(a.rubrik)}</h1></div>
        {a.instrument && <InstrumentSkop i={a.instrument} />}
        <div className="lead"><p className="when"><Link href={`/led/${a.led}`}>{ledet(a.led).namn}</Link><br />{datum(a.publicerad)}</p>
          <div className="stand"><p>{hart(a.ingress)}</p></div></div>
        <div className="body">{a.block.map((b, i) => <Stycke key={i} b={b} />)}</div>
        {a.forlopp && <Forlopp rubrik={a.forlopp.rubrik} poster={a.forlopp.poster.map(p => ({ slag: p.slag, nod: <Postrad p={p} /> }))} />}
        <section className="end">
          <div><h2>Öppna frågor</h2><ul className="openq">{a.fragor.map(f => <li key={f}>{hart(f)}</li>)}</ul>
            <h2>Följ vidare</h2><ul className="openq">{a.profiler.map(profil).map(p => <li key={p.id}><Link href={`/profil/${p.id}`}>{p.namn}</Link><br />{p.roll}</li>)}</ul></div>
          <div><h2>Så gjordes artikeln</h2><p>{a.tillkomst}</p>
            <ul className="hist">{a.historik.map(h => <li key={h.text}><b>{datum(h.datum)}</b> {h.text} <Link href="/rattelser">Se rättelserna</Link></li>)}</ul>
            <h3>{kallor.length} källor</h3><ol className="srcs">{kallor.map(k => <li key={k.url}><b>{k.utgivare}</b><a href={k.url} rel="noopener" lang="en">{k.titel}</a></li>)}</ol></div>
        </section>
        <Kommentarer slug={a.slug} />
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </Ram>
  );
}
