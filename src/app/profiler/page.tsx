import type { Metadata } from "next";
import Link from "next/link";
import { ProfilKatalog } from "@/components/ProfilKatalog";
import { Ram } from "@/components/Ram";
import { profiler } from "@/lib/innehall";
import { LINSER } from "@/lib/linser";

export const metadata: Metadata = {
  title: "Profiler",
  description: "Levande profiler över modeller, AI-labb, agentramverk, chip, datacenter, tekniker och lagar som Positronic följer.",
  alternates: { canonical: "/profiler" },
};

export default function Page() {
  const aktiva = LINSER.filter(l => profiler.some(p => p.lins === l.id));
  return (
    <Ram>
      <div className="headl"><h1>Profiler</h1></div>
      <div className="lead">
        <p className="when">{profiler.length} levande profiler · {LINSER.length} linser</p>
        <div className="stand">
          <p>Det vi följer över tid: modeller, agentramverk, AI-labb, hårdvara, datacenter, tekniker och regelverk. Varje profil samlar samma nyckelmått mot originalkällor.</p>
          {aktiva.length > 0 && (
            <p className="las">Jämför direkt: {aktiva.map((l, idx) => <span key={l.id}>{idx > 0 && " · "}<Link href={`/jamfor/${l.id}`}>{l.plural}</Link></span>)}</p>
          )}
        </div>
      </div>
      <ProfilKatalog profiler={profiler} linser={LINSER} />
      <section className="kort">
        <h2>Alla profillinser vi bevakar</h2>
        <p>När en entitet återkommer i rapporteringen får den en egen profil enligt sin lins och dess fasta nyckelmått.</p>
        <ul>
          {LINSER.map(l => {
            const n = profiler.filter(p => p.lins === l.id).length;
            return (
              <li key={l.id}>
                <b>{n > 0 ? <Link href={`/jamfor/${l.id}`}>{l.plural}</Link> : l.plural}</b>
                <p>{l.beskrivning}{n > 0 ? ` (${n} profil${n > 1 ? "er" : ""})` : ""}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </Ram>
  );
}
