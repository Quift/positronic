import type { Forklaringar as F, Provning, Teknik as T } from "@/lib/typer";
import { hart, talfint } from "@/lib/text";

const UTFALL = { stammer: "Stämmer", "stammer-inte": "Stämmer inte", delvis: "Stämmer delvis", oavgjort: "Går inte att avgöra" } as const;
const DOM = { for: "Talar för", emot: "Talar emot", delvis: "Delvis för", obestamd: "Säger inget om" } as const;

const Belagg = ({ id, children }: { id: string; children: React.ReactNode }) => <a className="ev" href={`/belagg#${id}`} data-belagg={id}>{children}</a>;

/** Hur tekniken fungerar, steg för steg, och vad den kostar. */
export function Teknik({ t }: { t: T }) {
  return <section className="bred" id="sa-fungerar-det">
    <h2 className="del">{hart(t.titel)}</h2>
    <ol className="tekn">{t.steg.map((s, i) => <li key={s.namn}><span>{i + 1}</span><div><h3>{hart(s.namn)}</h3><p>{hart(s.text)}</p></div></li>)}</ol>
    <dl className="vikt"><div><dt>Priset</dt><dd>{hart(t.avvagning)}</dd></div><div><dt>Där det inte räcker</dt><dd>{hart(t.begransning)}</dd></div></dl>
  </section>;
}

/** Talen en prövning gjordes på. Staplarna har samma skala och börjar på noll; varje tal öppnar sitt belägg. */
function Matning({ p }: { p: Provning }) {
  const punkter = p.punkter ?? [], tak = Math.max(...punkter.map(x => Math.abs(x.varde)));
  const stapel = punkter.length > 1 && tak > 0 && punkter.every(x => x.varde >= 0);
  return <ul className="matt">{punkter.map((x, i) => <li key={i}>
    <span>{hart(x.etikett)}</span>
    {stapel && <i aria-hidden="true"><b style={{ width: `${(x.varde / tak * 100).toFixed(1)}%` }} /></i>}
    <strong><Belagg id={x.belagg}>{talfint(x.varde)} {x.enhet}</Belagg></strong>
  </li>)}</ul>;
}

function Prov({ p, skolor }: { p: Provning; skolor: F["skolor"] }) {
  return <li className="prov">
    <p className="prov__utfall"><b className={`led led--${p.utfall}`}>{p.utfall === "oavgjort" ? "?" : ""}</b>{UTFALL[p.utfall]}</p>
    <div>
      <h3>{hart(p.pastaende)}</h3>
      {p.punkter && <Matning p={p} />}
      {p.berakning && <p className="prov__rakn">{hart(p.berakning)}</p>}
      {p.bedomning && <p>{hart(p.bedomning)}</p>}
      <ul className="domar">{p.domar.map(d => <li key={d.skola} className={`dom--${d.dom}`}>{DOM[d.dom]}: {hart(skolor[d.skola].namn)}</li>)}</ul>
      {p.forbehall && <p className="prov__forb">{hart(p.forbehall)}</p>}
    </div>
  </li>;
}

/** Förklaringarna mot varandra: vad var och en säger, vad mätningarna gav och vad som återstår. */
export function Forklaringar({ f }: { f: F }) {
  const antal = (n: number, dom: string) => f.provningar.flatMap(p => p.domar).filter(d => d.skola === n && d.dom === dom).length;
  const matningar = f.provningar.filter(p => p.slag === "matning").length;
  return <section className="bred" id="forklaringarna">
    <h2 className="del del--stor">{hart(f.fraga)}</h2>
    <ol className="skolor">{f.skolor.map((s, n) => <li key={s.namn}>
      <h3>{hart(s.namn)}</h3><p>{hart(s.mekanism)}</p>
      <p className="stallning"><b>{antal(n, "for")}</b> för <b>{antal(n, "emot")}</b> emot</p>
      {s.roster.length > 0 && <details><summary>{s.roster.length === 1 ? `Vad ${s.roster[0].vem} säger` : `Vad ${s.roster.length} källor säger`}</summary><div>{s.roster.map((r, i) => <p key={i}><b>{r.vem}</b> {r.hallning === "bestrider" ? "(bestrider)" : ""} {hart(r.text)} {r.belagg && <Belagg id={r.belagg}>Originalet</Belagg>}</p>)}</div></details>}
    </li>)}</ol>
    <h3 className="prov__rubrik">Så prövade vi dem</h3>
    <ol className="provningar">{f.provningar.map(p => <Prov key={p.pastaende} p={p} skolor={f.skolor} />)}</ol>
    <aside className="obs"><h3>Vad det säger</h3><p>{hart(f.slutsats)}</p></aside>
    <p className="scope__not">{matningar > 0 ? "Där det står siffror har kod jämfört dem, och varje siffra är citerad ur sin källa. " : ""}Övriga bedömningar är gjorda av AI utifrån belagda påståenden.</p>
  </section>;
}
