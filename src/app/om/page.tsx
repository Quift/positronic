import type { Metadata } from "next";
import Link from "next/link";
import { Ram } from "@/components/Ram";
import { sajt } from "@/lib/innehall";

export const metadata: Metadata = { title: "Så görs tidningen", description: "Vad AI gör, vad som kontrolleras och vem som ansvarar." };
const DELAR = [
  ["AI skriver", "Systemet läser källor, samlar påståenden och skriver texten. Det kan göra fel, och därför ska varje viktigt påstående gå att öppna."],
  ["Beläggen är ordagranna", "Bakom en markering finns ett utdrag ur originalet, vem som säger det och en länk. Sajten går inte att bygga om ett belägg saknar källa eller utdrag."],
  ["Texterna växer", "En nyhet är en ändring i något vi redan följer. Profilerna uppdateras, och det står vad som ändrats och när."],
  ["Bolag om sig själva", "När ett bolag uttalar sig om sig själv står det att det är bolagets uppgift. Det gäller också bolagen vars AI vi använder."],
];
export default function Page() {
  return <Ram><div className="headl"><h1>Så görs tidningen</h1></div>
    <div className="lead"><p className="when">Ansvarig: {sajt.ansvarig}</p><div className="stand"><p>{sajt.beskrivning}</p></div></div>
    <div className="body">{DELAR.map(([r, t]) => <div className="row" key={r}><div className="txt"><h2>{r}</h2><p>{t}</p></div></div>)}
      <div className="row"><div className="txt"><p><Link href="/rattelser">Läs rättelserna</Link></p></div></div></div></Ram>;
}
