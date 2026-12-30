"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Avdelningarna som en radioskala. Alla listor finns i sidan; skalan väljer vilken som syns. */
export function Radio({ stationer, start }: { stationer: { id: string; namn: string; lista: ReactNode }[]; start: number }) {
  const [vald, valj] = useState(start);
  const rad = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = rad.current?.children[start] as HTMLElement | undefined; if (b && rad.current) rad.current.scrollLeft = b.offsetLeft - 60; }, [start]);
  return <section className="radio" aria-label="Avdelningarna">
    <div className="skala" style={{ "--p": vald, "--n": stationer.length } as CSSProperties}>
      <div className="stationer" role="group" ref={rad}>{stationer.map((s, i) => <button key={s.id} type="button" aria-pressed={vald === i} onClick={() => valj(i)}>{s.namn}</button>)}</div>
      <div className="ticks" aria-hidden="true">{Array.from({ length: stationer.length * 10 + 1 }, (_, i) => <i key={i} className={i % 10 === 0 ? "s" : undefined} />)}</div>
      <div className="visare" aria-hidden="true" />
    </div>
    {stationer.map((s, i) => <div key={s.id} hidden={vald !== i}>{s.lista}</div>)}
  </section>;
}
