import Link from "next/link";
import type { ReactNode } from "react";
import { kedjan, sajt } from "@/lib/innehall";
import type { BelaggMedKalla } from "@/lib/typer";
import { Kallpanel } from "./Kallpanel";
import { Nyhetsbrev } from "./Nyhetsbrev";
import { Ton } from "./Ton";

/** Apparatens hölje: märke, högtalargaller, tonreglage, avdelningar, fot och källpanel. */
export function Ram({ led, belagg = [], datumrad, children }: { led?: string; belagg?: BelaggMedKalla[]; datumrad?: string; children: ReactNode }) {
  return <div className="app">
    <a className="hopp" href="#innehall">Till innehållet</a>
    <header className="top">
      <div className="top__rad"><Link className="marke" href="/"><i />{sajt.namn.toLowerCase()}</Link><div className="hogtalare" aria-hidden="true" />{datumrad && <span className="datum">{datumrad}</span>}<Ton /></div>
      <nav aria-label="Avdelningar"><ul>{kedjan.map(l => <li key={l.id}><Link href={`/led/${l.id}`} aria-current={l.id === led ? "true" : undefined}>{l.namn}</Link></li>)}<li><Link href="/profiler">Profiler</Link></li></ul></nav>
    </header>
    <main id="innehall">{children}</main>
    <Nyhetsbrev />
    <footer><Link className="marke" href="/"><i />{sajt.namn.toLowerCase()}</Link>
      <ul><li><Link href="/profiler">Profiler</Link></li><li><Link href="/om">Så görs tidningen</Link></li><li><Link href="/rattelser">Rättelser</Link></li><li><Link href="/belagg">Alla belägg</Link></li><li><a href="/rss.xml">RSS</a></li><li><a href="/llms.txt">llms.txt</a></li></ul>
      <p>Skrivs med AI. Ansvarig: {sajt.ansvarig}.</p>
    </footer>
    <Kallpanel belagg={belagg} />
  </div>;
}
