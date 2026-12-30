"use client";
import { useState } from "react";
import type { Serie, Trappa } from "@/lib/typer";
import { hart, tal } from "@/lib/text";

const pc = (v: number, tak: number) => `${(v / tak * 100).toFixed(2)}%`;
const Skala = ({ tak }: { tak: number }) => [0, 5000, 10000, 15000].filter(v => v < tak).map(v => <p key={v} className="gl" style={{ bottom: pc(v, tak) }}><span>{tal(v)}</span></p>);

/** Från ett uppmätt värde till nästa, genom delar som tillsammans är hela skillnaden. */
export function TrappSkop({ i }: { i: Trappa }) {
  const [vald, valj] = useState<number | null>(null);
  let bas = i.fran.varde;
  const steg = i.delar.map(d => { const s = { ...d, bas }; bas += d.varde; return s; });
  const y0 = 100 - i.fran.varde / i.tak * 100, y1 = 100 - i.till.varde / i.tak * 100;
  return (
    <figure className="scope">
      <figcaption>{i.titel}</figcaption>
      <div className="screen">
        <div className="plot"><Skala tak={i.tak} />
          <svg className="beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="glow" d={`M0 ${y0}H28M86 ${y1}H100`} /><path className="line" d={`M0 ${y0}H28M86 ${y1}H100`} />
          </svg>
          <p className="lvl l0" style={{ bottom: pc(i.fran.varde, i.tak) }}><b>{tal(i.fran.varde)}</b><span>{i.fran.etikett}</span></p>
          <p className="lvl l1" style={{ bottom: pc(i.till.varde, i.tak) }}><b>{tal(i.till.varde)}</b><span>{i.till.etikett}</span></p>
        </div>
        <div className={vald === null ? "chs" : "chs one"} role="group" aria-label="Delarna i ökningen">
          {steg.map((d, n) => <button key={d.namn} type="button" className="ch" aria-pressed={vald === n} onClick={() => valj(vald === n ? null : n)}>
            <span className="col-area"><i style={{ bottom: pc(d.bas, i.tak), height: pc(d.varde, i.tak) }} /></span>
            <b>+{tal(d.varde)}</b><span className="ch__namn">{d.namn}</span>
          </button>)}
        </div>
      </div>
      <p className="read-out" aria-live="polite">{hart(vald === null ? i.ingress : i.delar[vald].text)}
        {vald !== null && <> <a className="ev" href={`/belagg#${i.delar[vald].belagg}`} data-belagg={i.delar[vald].belagg}>Visa belägget</a></>}</p>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}

/** Samma mått över tid. Varje stapel öppnar sitt belägg. */
export function SerieSkop({ i }: { i: Serie }) {
  return (
    <figure className="scope">
      <figcaption>{i.titel}</figcaption>
      <div className="screen screen--serie"><div className="plot"><Skala tak={i.tak} />
        <div className="serie">{i.serier.map((s, n) => <a key={s.etikett} href={`/belagg#${s.belagg}`} data-belagg={s.belagg} className={n === i.serier.length - 1 ? "nu" : undefined}>
          <span className="serie__yta"><b style={{ bottom: pc(s.varde, i.tak) }}>{tal(s.varde)}</b><i style={{ height: pc(s.varde, i.tak) }} /></span><span className="ch__namn">{s.etikett}</span></a>)}</div>
      </div></div>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}
