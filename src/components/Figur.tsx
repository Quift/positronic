import type { CSSProperties } from "react";
import { belagg } from "@/lib/innehall";
import { hart, tal } from "@/lib/text";
import type { Diagram } from "@/lib/typer";

/** Staplar på en skala från noll, med enhet och källa. Källan öppnar sitt belägg. */
export function Figur({ i }: { i: Diagram }) {
  const v = (x: number) => ({ "--v": +(x / i.tak).toFixed(4) }) as CSSProperties;
  return (
    <figure className="figur">
      <figcaption>{hart(i.titel)}, {i.enhet}</figcaption>
      <div className="figur__plot">
        {i.mal && <p className="figur__mal" style={v(i.mal.varde)} data-hoger={i.mal.varde / i.tak < 0.4 || undefined}><span>{hart(i.mal.etikett)}</span></p>}
        {i.rader.map(r => <div key={r.namn} className="figur__rad" data-framhavd={r.framhavd || undefined}>
          <p className="figur__namn"><span>{hart(r.namn)}</span><b>{hart(r.visat)}</b></p><div className="figur__spar"><i style={v(r.varde)} /></div>
        </div>)}
      </div>
      <p className="figur__skala" aria-hidden="true">{i.streck.map(s => <span key={s} style={v(s)} data-sist={s === i.tak || undefined}>{tal(s)}</span>)}</p>
      <p className="figur__kalla">Källa: {i.kallor.map((k, n) => <span key={k.belagg}>{n > 0 && ", "}<a className="ev" href={`/belagg#${k.belagg}`} data-belagg={k.belagg}>{belagg[k.belagg].k.utgivare}</a></span>)}.
        {i.egen && <> <b>Egen beräkning:</b> {hart(i.egen)}</>}</p>
    </figure>
  );
}
