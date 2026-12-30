"use client";
import { useEffect, useRef, useState } from "react";
import type { BelaggMedKalla } from "@/lib/typer";
import { datum, hart, kalldatum } from "@/lib/text";

const SLAG = { primar: "Primärkälla", myndighet: "Myndighet", press: "Press", analys: "Analys" };

/** Öppnar belägget på sidan när läsaren trycker på en markering. Läsaren lämnar aldrig meningen. */
export function Kallpanel({ belagg }: { belagg: BelaggMedKalla[] }) {
  const ruta = useRef<HTMLDialogElement>(null);
  const [b, valj] = useState<BelaggMedKalla | null>(null);
  useEffect(() => {
    const klick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = (e.target as Element).closest<HTMLElement>("[data-belagg]")?.dataset.belagg;
      const traff = belagg.find(x => x.id === id);
      if (!traff) return;
      e.preventDefault();
      valj(traff);
      if (!ruta.current?.open) ruta.current?.showModal();
    };
    document.addEventListener("click", klick);
    return () => document.removeEventListener("click", klick);
  }, [belagg]);
  return (
    <dialog ref={ruta} className="kalla" aria-labelledby="kalla-vem" onClick={e => { if (e.target === ruta.current) ruta.current?.close(); }}>
      {b && <div className="kalla__in">
        <form method="dialog"><button className="kalla__stang">Stäng</button></form>
        <p className="kalla__vem" id="kalla-vem">{b.vem}</p>
        <p className="kalla__text">{hart(b.text)}</p>
        <blockquote lang="en">{b.original}</blockquote>
        <p className="kalla__meta">{SLAG[b.k.slag]}: {b.k.utgivare}, {kalldatum(b.k.datum)}. Utdraget kontrollerat {datum(b.kontrollerad)}.</p>
        <a href={b.k.url} rel="noopener">Öppna originalet</a>
      </div>}
    </dialog>
  );
}
