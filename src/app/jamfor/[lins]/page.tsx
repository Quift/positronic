import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ram } from "@/components/Ram";
import { MatrisSkop } from "@/components/Skop";
import { belaggI, profiler } from "@/lib/innehall";
import { LINSER, linsMeta } from "@/lib/linser";
import type { Matris } from "@/lib/typer";

export const dynamicParams = false;
export function generateStaticParams() {
  const aktiva = new Set(profiler.map(p => p.lins).filter(Boolean));
  return LINSER.filter(l => aktiva.has(l.id)).map(l => ({ lins: l.id }));
}

type P = { params: Promise<{ lins: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const m = linsMeta((await params).lins);
  if (!m) return {};
  return {
    title: `Jämför ${m.plural.toLowerCase()}`,
    description: m.beskrivning,
    alternates: { canonical: `/jamfor/${m.id}` },
  };
}

export default async function Page({ params }: P) {
  const m = linsMeta((await params).lins);
  if (!m) notFound();
  const match = profiler.filter(p => p.lins === m.id);
  if (!match.length) notFound();

  const kolumner = [...new Set(match.flatMap(p => p.lage.map(l => l.namn)))];
  const matris: Matris = {
    typ: "matris",
    titel: `${m.plural} — verifierade nyckelmått sida vid sida`,
    ingress: `${match.length} ${match.length === 1 ? "profil" : "profiler"} i linsen ${m.namn.toLowerCase()}. Varje siffra öppnar sitt ordagranna belägg.`,
    kolumner,
    rader: match.map(p => ({
      namn: p.namn,
      profil: p.id,
      varden: kolumner.map(kol => {
        const hit = p.lage.find(l => l.namn === kol);
        return hit ? { text: hit.varde, belagg: hit.belagg } : { text: "—" };
      }),
    })),
    not: "Tabellen byggs automatiskt ur Positronics levande profiler och uppdateras vid varje publicering.",
  };

  return (
    <Ram led={m.led} belagg={belaggI(match)}>
      <div className="headl"><h1>{m.plural}</h1></div>
      <div className="lead">
        <p className="when"><Link href="/profiler">Alla profiler</Link><br />Lins: {m.namn}</p>
        <div className="stand"><p>{m.beskrivning}</p></div>
      </div>
      <div className="jamfor-skop"><MatrisSkop i={matris} /></div>
      <section className="kort">
        <h2>Profiler i denna jämförelse</h2>
        <ul>{match.map(p => <li key={p.id}><Link href={`/profil/${p.id}`}><b>{p.namn}</b></Link><p>{p.roll}</p></li>)}</ul>
      </section>
    </Ram>
  );
}
