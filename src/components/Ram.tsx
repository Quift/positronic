import Link from "next/link";
import type { ReactNode } from "react";
import { kedjan, sajt } from "@/lib/innehall";
import type { BelaggMedKalla } from "@/lib/typer";
import { Kallpanel } from "./Kallpanel";
import { Nyhetsbrev } from "./Nyhetsbrev";

/** Sidans ram: titelrad med kedjan, innehåll, fot och källpanelen. */
export function Ram({ led, belagg = [], children }: { led?: string; belagg?: BelaggMedKalla[]; children: ReactNode }) {
  return <>
    <a className="hopp" href="#innehall">Till innehållet</a>
    {sajt.status === "utkast" && <p className="utkast">Förhandsvisning. Innehållet är ett utkast och ännu inte granskat av en människa.</p>}
    <header className="top"><Link className="name" href="/">{sajt.namn}</Link>
      <nav aria-label="Avdelningar"><ul>{kedjan.map(l => <li key={l.id}><Link href={`/led/${l.id}`} aria-current={l.id === led ? "true" : undefined}>{l.namn}</Link></li>)}<li><Link href="/profiler">Profiler</Link></li></ul></nav>
    </header>
    <main id="innehall">{children}</main>
    <Nyhetsbrev />
    <footer><Link className="name" href="/">{sajt.namn}</Link>
      <ul><li><Link href="/profiler">Profiler</Link></li><li><Link href="/om">Så görs tidningen</Link></li><li><Link href="/rattelser">Rättelser</Link></li><li><Link href="/belagg">Alla belägg</Link></li><li><a href="/rss.xml">RSS</a></li><li><a href="/llms.txt">llms.txt</a></li></ul>
      <p>Skrivs med AI. Ansvarig: {sajt.ansvarig}.</p>
    </footer>
    <Kallpanel belagg={belagg} />
  </>;
}
