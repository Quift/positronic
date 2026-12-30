"use client";
import { useState, type CSSProperties } from "react";
import type { Forloppet, Matskala, Serie, Trappa } from "@/lib/typer";
import { hart, tal } from "@/lib/text";

const pc = (v: number, tak: number) => `${(v / tak * 100).toFixed(2)}%`;
const Skala = ({ tak, streck }: Matskala) => streck.map(v => <p key={v} className="gl" style={{ bottom: pc(v, tak) }}><span>{tal(v)}</span></p>);

/** Från ett uppmätt värde till nästa, genom delar som tillsammans är hela skillnaden. */
export function TrappSkop({ i }: { i: Trappa }) {
  const [vald, valj] = useState<number | null>(null);
  let bas = i.fran.varde;
  const steg = i.delar.map(d => { const s = { ...d, bas }; bas += d.varde; return s; });
  const y0 = 100 - i.fran.varde / i.tak * 100, y1 = 100 - i.till.varde / i.tak * 100;
  return (
    <figure className="scope">
      <figcaption>{i.titel}, {i.enhet}</figcaption>
      <div className="screen">
        <div className="plot"><Skala {...i} />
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

/** Nyheter utan jämförbara tal: en bana per part, heldraget för det som har hänt och streckat för det som återstår. */
export function ForloppSkop({ i }: { i: Forloppet }) {
  const [vald, valj] = useState<number | null>(null);
  const HOJD = [44, 92], fran = 12, bredd = (100 - fran) / i.steg.length;
  const y = (n: number) => 100 - HOJD[i.steg[n].part], x = (n: number) => +(fran + bredd * (n + 1)).toFixed(4);
  const stracka = (a: number, b: number, start: string) => i.steg.slice(a, b + 1).reduce((d, _, n) => `${d}V${y(a + n)}H${x(a + n)}`, start);
  const hittills = stracka(0, i.nu, `M${fran} ${y(0)}`), kvar = stracka(i.nu + 1, i.steg.length - 1, `M${x(i.nu)} ${y(i.nu)}`);
  const s = vald === null ? null : i.steg[vald];
  return (
    <figure className="scope gang">
      <figcaption>{i.titel}<p className="gang__status">{hart(i.lage)}</p></figcaption>
      <div className="gang__screen">
        <div className="gang__plot">{i.parter.map((p, n) => <p key={p} className="gang__bana" style={{ "--v": HOJD[n] / 100 } as CSSProperties}><span>{p}</span></p>)}
          <svg className="beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="ahead" d={kvar} /><path className="glow" d={hittills} /><path className="line" d={hittills} />
          </svg>
        </div>
        <ol className={vald === null ? "gang__steg" : "gang__steg one"} style={{ "--n": i.steg.length } as CSSProperties}>
          {i.steg.map((d, n) => <li key={d.namn}><button type="button" aria-pressed={vald === n} data-ahead={n > i.nu || undefined} data-turn={(n > 0 && i.steg[n - 1].part !== d.part) || undefined} onClick={() => valj(vald === n ? null : n)}>
            <span className="gang__cell" style={{ "--v": HOJD[d.part] / 100, "--lane": d.part } as CSSProperties}><i /></span>
            <span className="gang__namn"><span className="gang__part">{i.parter[d.part]}: </span>{d.namn}</span><span className="gang__datum">{d.datum}</span>
          </button></li>)}
        </ol>
      </div>
      <p className="read-out" aria-live="polite">{hart(s ? s.text : i.ingress)}
        {s?.belagg && <> <a className="ev" href={`/belagg#${s.belagg}`} data-belagg={s.belagg}>Visa belägget</a></>}</p>
      {i.not && <p className="scope__not">{hart(i.not)}</p>}
    </figure>
  );
}

/** Första skärmen väljs efter vad ärendet har att visa. */
export const Skop = ({ i }: { i: Trappa | Forloppet }) => (i.typ === "forlopp" ? <ForloppSkop i={i} /> : <TrappSkop i={i} />);

/** Samma mått över tid. Varje stapel öppnar sitt belägg. */
export function SerieSkop({ i }: { i: Serie }) {
  return (
    <figure className="scope">
      <figcaption>{i.titel}, {i.enhet}</figcaption>
      <div className="screen screen--serie"><div className="plot"><Skala {...i} />
        <div className="serie">{i.serier.map((s, n) => <a key={s.etikett} href={`/belagg#${s.belagg}`} data-belagg={s.belagg} className={n === i.serier.length - 1 ? "nu" : undefined}>
          <span className="serie__yta"><b style={{ bottom: pc(s.varde, i.tak) }}>{tal(s.varde)}</b><i style={{ height: pc(s.varde, i.tak) }} /></span><span className="ch__namn">{s.etikett}</span></a>)}</div>
      </div></div>
      <p className="scope__not">{hart(i.not)}</p>
    </figure>
  );
}
