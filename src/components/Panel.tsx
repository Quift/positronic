import type { Matare, Panel } from "@/lib/typer";
import { hart } from "@/lib/text";

function Visare({ m }: { m: Extract<Matare, { slag: "visare" }> }) {
  const vinkel = m.lage === null ? 0 : -75 + m.lage * 150;
  return <svg viewBox="0 0 200 112" aria-hidden="true">
    <path className="arc" d="M20 100A80 80 0 0 1 180 100" />
    {Array.from({ length: 11 }, (_, i) => -75 + i * 15).map(a => <line key={a} className="tk" x1="100" y1="20" x2="100" y2={a % 45 === 0 ? 31 : 26} transform={`rotate(${a} 100 100)`} />)}
    <text x="44" y="94">{m.min}</text>{m.lage === null && <text x="100" y="52">?</text>}<text x="156" y="94">{m.max}</text>
    <g transform={`rotate(${vinkel} 100 100)`}><g className="needle"><line x1="100" y1="100" x2="100" y2="24" /></g></g><circle cx="100" cy="100" r="9" />
  </svg>;
}
function Matarbild({ m }: { m: Matare }) {
  if (m.slag === "kalender") return <span className="kal">{m.dagar.map(d => <span key={d} className={m.markerade.includes(d) ? "on" : undefined}>{d}</span>)}</span>;
  if (m.slag === "lampa") return <span className={m.pa ? "lampa on" : "lampa"}><b /></span>;
  return <Visare m={m} />;
}

/** Instrumentpanelen. Varje ruta är en uppgift och öppnar sitt belägg. */
export function PanelInstrument({ i }: { i: Panel }) {
  return <figure className="instrument" aria-label={i.titel}>
    <div className="panel">{i.rutor.map(r => <a key={r.namn} className="cell" href={`/belagg#${r.belagg}`} data-belagg={r.belagg}>
      <span className="lbl">{r.namn}</span><span className="dial"><Matarbild m={r.matare} /></span>
      <strong>{hart(r.varde)}</strong>{r.under && <small>{r.under}</small>}
    </a>)}</div>
    {i.not && <figcaption className="scope__not">{hart(i.not)}</figcaption>}
  </figure>;
}
