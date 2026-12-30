"use client";
import Link from "next/link";
import { useState } from "react";
import type { Flode, Instrument, Matris, Serie, Trappa } from "@/lib/typer";
import { hart, tal } from "@/lib/text";
import { PanelInstrument } from "./Panel";

const pc = (v: number, tak: number) => `${(v / tak * 100).toFixed(2)}%`;

/** Beräknar jämna, lättlästa skalstreck för valfri storleksordning (från 0,5 till 100 000+). */
function skalstreck(tak: number): number[] {
  if (!(tak > 0)) return [0];
  const raw = tak / 3.6;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / pow;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * pow;
  const out: number[] = [];
  for (let v = 0; v < tak * 0.96; v = Number((v + step).toPrecision(6))) out.push(v);
  return out;
}

const Skala = ({ tak }: { tak: number }) => skalstreck(tak).map(v => <p key={v} className="gl" style={{ bottom: pc(v, tak) }}><span>{tal(v)}</span></p>);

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
        <div className={vald === null ? "chs" : "chs one"} style={{ gridTemplateColumns: `repeat(${steg.length}, 1fr)` }} role="group" aria-label="Delarna i ökningen">
          {steg.map((d, n) => <button key={d.namn} type="button" className="ch" aria-pressed={vald === n} onClick={() => valj(vald === n ? null : n)}>
            <span className="col-area"><i style={{ bottom: pc(d.bas, i.tak), height: pc(d.varde, i.tak) }} /></span>
            <b>{d.varde >= 0 ? `+${tal(d.varde)}` : tal(d.varde)}</b><span className="ch__namn">{d.namn}</span>
          </button>)}
        </div>
      </div>
      <p className="read-out" aria-live="polite">{hart(vald === null ? i.ingress : i.delar[vald].text)}
        {vald !== null && <> <a className="ev" href={`/belagg#${i.delar[vald].belagg}`} data-belagg={i.delar[vald].belagg}>Visa belägget</a></>}</p>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}

/** Samma mått över tid eller mellan alternativ. Varje stapel öppnar sitt belägg. */
export function SerieSkop({ i }: { i: Serie }) {
  return (
    <figure className="scope">
      <figcaption>{i.titel}</figcaption>
      <div className="screen screen--serie"><div className="plot"><Skala tak={i.tak} />
        <div className="serie" style={{ gridTemplateColumns: `repeat(${i.serier.length}, 1fr)` }}>{i.serier.map((s, n) => <a key={s.etikett} href={`/belagg#${s.belagg}`} data-belagg={s.belagg} className={n === i.serier.length - 1 ? "nu" : undefined}>
          <span className="serie__yta"><b style={{ bottom: pc(s.varde, i.tak) }}>{tal(s.varde)}</b><i style={{ height: pc(s.varde, i.tak) }} /></span><span className="ch__namn">{s.etikett}</span></a>)}</div>
      </div></div>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}

/** Jämförelsematris på mätskärmen: flera modeller, verktyg eller chip sida vid sida. */
export function MatrisSkop({ i }: { i: Matris }) {
  return (
    <figure className="scope">
      <figcaption>{i.titel}</figcaption>
      {i.ingress && <p className="read-out">{hart(i.ingress)}</p>}
      <div className="matris-wrap" tabIndex={0} role="region" aria-label={i.titel}>
        <table className="matris">
          <thead><tr><th scope="col">Jämfört</th>{i.kolumner.map(k => <th key={k} scope="col">{k}</th>)}</tr></thead>
          <tbody>{i.rader.map(r => (
            <tr key={r.namn}>
              <th scope="row">{r.profil ? <Link href={`/profil/${r.profil}`}>{r.namn}</Link> : r.namn}</th>
              {r.varden.map((v, idx) => (
                <td key={idx} className={v.fokus ? "fokus" : undefined}>
                  {v.belagg ? <a className="ev" href={`/belagg#${v.belagg}`} data-belagg={v.belagg}>{hart(v.text)}</a> : hart(v.text)}
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}

/** Stegvis mekanism- eller arkitekturdiagram på mätskärmen. */
export function FlodeSkop({ i }: { i: Flode }) {
  return (
    <figure className="scope">
      <figcaption>{i.titel}</figcaption>
      {i.ingress && <p className="read-out">{hart(i.ingress)}</p>}
      <ol className="flode">
        {i.steg.map((s, idx) => (
          <li key={s.namn}>
            <span className="flode__nr">{s.nr ?? String(idx + 1).padStart(2, "0")}</span>
            <h3>{hart(s.namn)}</h3>
            {s.varde && <p className="flode__val">{s.belagg ? <a className="ev" href={`/belagg#${s.belagg}`} data-belagg={s.belagg}>{hart(s.varde)}</a> : hart(s.varde)}</p>}
            <p className="flode__txt">{hart(s.text)}</p>
          </li>
        ))}
      </ol>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}

/** Väljer rätt Skopet-instrument för artikeln. */
export function InstrumentSkop({ i }: { i: Instrument }) {
  if (i.typ === "trappa") return <TrappSkop i={i} />;
  if (i.typ === "serie") return <SerieSkop i={i} />;
  if (i.typ === "matris") return <MatrisSkop i={i} />;
  if (i.typ === "panel") return <PanelInstrument i={i} />;
  return <FlodeSkop i={i} />;
}
